"""
OTP generation, hashing, verification, and SMS delivery.

SMS is sent via 2Factor.in (India-optimized, good test mode).
Local development can return test codes without an SMS provider.
"""

import os
from contextlib import contextmanager
from threading import Lock
from urllib.parse import quote
import math
import secrets
import logging
from datetime import datetime, timedelta, timezone

import httpx
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from sqlalchemy import func as sa_func, update, text

from app.models import OtpRequest, OtpPurpose

logger = logging.getLogger(__name__)
# The legacy provider embeds credentials and codes in its request path.
logging.getLogger("httpx").setLevel(logging.WARNING)
logging.getLogger("httpcore").setLevel(logging.WARNING)

# Use bcrypt for OTP hashing (same library as passwords, but OTPs are
# short-lived so the slower hash is acceptable for rate-limited requests)
_otp_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ── Configuration ────────────────────────────────────────────────────

OTP_LENGTH = 6
OTP_EXPIRY_MINUTES = 5
MAX_OTP_REQUESTS_PER_WINDOW = 3   # max 3 OTP sends per phone per 10 min
OTP_REQUEST_WINDOW_MINUTES = 10
MAX_VERIFY_ATTEMPTS = 5           # lock out after 5 failed verifications
RESEND_COOLDOWN_SECONDS = 60      # minimum seconds between OTP sends

SMS_API_KEY = os.getenv("SMS_API_KEY", "").strip()
SMS_API_BASE = "https://2factor.in/API/V1"


def local_otp_enabled() -> bool:
    return (
        not SMS_API_KEY
        and not os.getenv("RENDER")
        and os.getenv("ENVIRONMENT", "development").strip().lower() in {"development", "dev", "local"}
    )


# ── OTP generation and hashing ───────────────────────────────────────

def generate_otp() -> str:
    """Generate a random 6-digit numeric OTP."""
    # `random` is predictable and is not suitable for authentication codes.
    return f"{secrets.randbelow(10 ** OTP_LENGTH):0{OTP_LENGTH}d}"


class OtpCooldown(ValueError):
    def __init__(self, seconds: int):
        self.seconds = seconds
        super().__init__(f"Please wait {seconds} seconds before requesting a new OTP.")


def hash_otp(otp: str) -> str:
    """Hash an OTP for safe storage — never store plaintext."""
    return _otp_ctx.hash(otp)


def verify_otp_hash(plain_otp: str, hashed: str) -> bool:
    """Verify a plaintext OTP against its stored hash."""
    return _otp_ctx.verify(plain_otp, hashed)


# ── Rate limiting checks ────────────────────────────────────────────

def check_rate_limit(db: Session, phone: str, purpose: OtpPurpose) -> None:
    """
    Raise ValueError if the phone has exceeded the OTP request limit.
    Checks both the window limit and the resend cooldown.
    """
    now = datetime.now(timezone.utc)
    window_start = now - timedelta(minutes=OTP_REQUEST_WINDOW_MINUTES)

    # Count recent requests for this phone
    recent_count = (
        db.query(sa_func.count(OtpRequest.id))
        .filter(
            OtpRequest.phone_number == phone,
            OtpRequest.purpose == purpose,
            OtpRequest.created_at >= window_start,
        )
        .scalar()
    )

    # Check resend cooldown — most recent request must be > RESEND_COOLDOWN ago
    last_request = (
        db.query(OtpRequest)
        .filter(
            OtpRequest.phone_number == phone,
            OtpRequest.purpose == purpose,
        )
        .order_by(OtpRequest.created_at.desc(), OtpRequest.id.desc())
        .first()
    )
    if last_request and last_request.created_at:
        # Ensure last_request.created_at is timezone-aware
        last_created = last_request.created_at
        if last_created.tzinfo is None:
            last_created = last_created.replace(tzinfo=timezone.utc)
        elapsed = (now - last_created).total_seconds()
        if elapsed < RESEND_COOLDOWN_SECONDS:
            wait = math.ceil(RESEND_COOLDOWN_SECONDS - elapsed)
            if last_request.is_used or last_request.attempt_count >= MAX_VERIFY_ATTEMPTS:
                raise ValueError(f"Please wait {wait} seconds before requesting a new OTP.")
            raise OtpCooldown(wait)

    if recent_count >= MAX_OTP_REQUESTS_PER_WINDOW:
        raise ValueError(
            f"Too many OTP requests. Please wait before requesting again."
        )


def check_attempt_limit(otp_record: OtpRequest) -> None:
    """Raise ValueError if the OTP has been attempted too many times."""
    if otp_record.attempt_count >= MAX_VERIFY_ATTEMPTS:
        raise ValueError(
            "Too many verification attempts. Please request a new OTP."
        )


# ── OTP record management ───────────────────────────────────────────

_pending = set()
_pending_lock = Lock()


@contextmanager
def otp_delivery_slot(db: Session, phone: str, purpose: OtpPurpose):
    key = (phone, purpose.value)
    if db.get_bind().dialect.name == "postgresql":
        acquired = db.scalar(
            text("SELECT pg_try_advisory_xact_lock(hashtextextended(:key, 0))"),
            {"key": f"otp:{purpose.value}:{phone}"},
        )
        if not acquired:
            raise ValueError("An OTP request is already in progress.")
        yield
        return

    # Local SQLite deployments run in a single process.
    with _pending_lock:
        if key in _pending:
            raise ValueError("An OTP request is already in progress.")
        _pending.add(key)
    try:
        yield
    finally:
        with _pending_lock:
            _pending.remove(key)


def create_otp_record(
    db: Session, phone: str, purpose: OtpPurpose
) -> tuple[OtpRequest, str]:
    """
    Generate an OTP, store its hash, and return the record + plaintext code.

    The plaintext code is returned ONLY so it can be passed to send_otp_sms.
    It must NEVER be logged, stored in plaintext, or returned in an API response.
    """
    check_rate_limit(db, phone, purpose)

    otp_plain = generate_otp()
    otp_hashed = hash_otp(otp_plain)

    record = OtpRequest(
        phone_number=phone,
        otp_hash=otp_hashed,
        purpose=purpose,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES),
    )
    db.add(record)
    # Commit only once the provider accepts the message.

    return record, otp_plain


def get_latest_otp(
    db: Session, phone: str, purpose: OtpPurpose
) -> OtpRequest | None:
    """
    Return the newest OTP, even if it has already been used.
    """
    return (
        db.query(OtpRequest)
        .filter(
            OtpRequest.phone_number == phone,
            OtpRequest.purpose == purpose,
        )
        .order_by(OtpRequest.created_at.desc(), OtpRequest.id.desc())
        .first()
    )


def verify_and_consume_otp(
    db: Session, phone: str, otp_plain: str, purpose: OtpPurpose
) -> bool:
    """
    Verify an OTP and mark it as used if correct.

    Returns True on success, raises ValueError on failure.
    """
    record = get_latest_otp(db, phone, purpose)
    if not record or record.is_used:
        raise ValueError("No valid OTP found. Please request a new one.")

    check_attempt_limit(record)
    valid = verify_otp_hash(otp_plain, record.otp_hash)
    result = db.execute(
        update(OtpRequest)
        .where(
            OtpRequest.id == record.id,
            OtpRequest.is_used.is_(False),
            OtpRequest.expires_at > datetime.now(timezone.utc),
            OtpRequest.attempt_count < MAX_VERIFY_ATTEMPTS,
        )
        .values(
            attempt_count=OtpRequest.attempt_count + 1,
            is_used=valid,
        )
        .execution_options(synchronize_session=False)
    )

    if result.rowcount != 1:
        raise ValueError("No valid OTP found. Please request a new one.")
    if not valid:
        db.refresh(record)
        remaining = MAX_VERIFY_ATTEMPTS - record.attempt_count
        db.commit()
        raise ValueError(f"Incorrect OTP. {remaining} attempt(s) remaining.")

    # The caller commits the OTP and the account change together.
    return True


# ── SMS sending ──────────────────────────────────────────────────────

async def send_otp_sms(phone: str, otp: str) -> bool:
    """
    Send the OTP via 2Factor.in SMS API.

    Local development can bypass SMS delivery when no provider is configured.
    """
    if not SMS_API_KEY:
        if local_otp_enabled():
            return True
        logger.error("SMS delivery is unavailable because the SMS provider is not configured")
        return False

    try:
        # 2Factor.in transactional SMS API
        url = f"{SMS_API_BASE}/{SMS_API_KEY}/SMS/{phone}/{otp}"
        template = os.getenv("SMS_TEMPLATE_NAME", "").strip()
        if template:
            url += "/" + quote(template, safe="")
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.post(url)
            response.raise_for_status()
            data = response.json()

        if data.get("Status") == "Success":
            logger.info("[OTP] SMS sent successfully")
            return True
        else:
            logger.error("[OTP] SMS provider rejected delivery")
            return False

    except httpx.TimeoutException:
        logger.warning("[OTP] SMS provider timed out")
        return False
    except httpx.HTTPStatusError as exc:
        logger.warning("[OTP] SMS provider returned HTTP %s", exc.response.status_code)
        return False
    except Exception as e:
        logger.error("[OTP] SMS delivery failed (%s)", type(e).__name__)
        return False
