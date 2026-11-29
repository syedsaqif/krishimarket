import os
import logging
from collections import deque
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.types import ASGIApp, Receive, Scope, Send
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware
from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from app.database import engine, Base, SessionLocal, ensure_sqlite_schema
from app import models  # noqa: F401
from app.auth import get_current_user
from app.models import User, UserRole
from app.rate_limiter import cleanup_rate_limits
from app.services.storage_service import UPLOAD_DIR
from app.services.price_ingestion import sync_prices, backfill_prices
from app.routers import auth as auth_router
from app.routers import lots as lots_router
from app.routers import offers as offers_router
from app.routers import transactions as transactions_router
from app.routers import disputes as disputes_router
from app.routers import prices as prices_router
from app.routers import forecast as forecast_router
from app.routers import ratings as ratings_router
from app.routers import verification as verification_router
from app.routers import notifications as notifications_router
from app.routers import price_alerts as price_alerts_router
from app.routers import translation as translation_router
from app.routers import voice as voice_router
from app.routers import tts as tts_router

load_dotenv()
logger = logging.getLogger(__name__)

Base.metadata.create_all(bind=engine)
ensure_sqlite_schema()


# ── Security Middleware ──────────────────────────────────────────────


class RequestSizeLimitMiddleware:
    """Enforce the request limit before passing the body to an endpoint."""

    def __init__(self, app: ASGIApp, max_body_bytes: int):
        self.app = app
        self.max_body_bytes = max_body_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        length = Request(scope).headers.get("content-length")
        if length is not None:
            if not length.isascii() or not length.isdecimal() or len(length) > 19:
                await JSONResponse({"detail": "Invalid Content-Length"}, status_code=400)(scope, receive, send)
                return
            if int(length) > self.max_body_bytes:
                await JSONResponse({"detail": "Request body too large"}, status_code=413)(scope, receive, send)
                return
            await self.app(scope, receive, send)
            return

        # A streaming request may arrive without a declared content length.
        buffered = deque()
        size = 0
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            size += len(message.get("body", b""))
            if size > self.max_body_bytes:
                await JSONResponse({"detail": "Request body too large"}, status_code=413)(scope, receive, send)
                return
            buffered.append(message)
            if not message.get("more_body", False):
                break

        async def replay():
            return buffered.popleft() if buffered else await receive()

        await self.app(scope, replay, send)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security-related response headers to every backend response."""

    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        # Prevent API responses from being cached by shared caches
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        return response


# ── App configuration ────────────────────────────────────────────────

is_hosted = bool(os.getenv("RENDER")) or os.getenv("ENVIRONMENT", "").strip().lower() == "production"
app = FastAPI(
    title="KrishiMarket API",
    description="Farmer-Buyer marketplace backend with price discovery and forecasting",
    version="1.0.0",
    # Hide docs in production for reduced attack surface
    docs_url=None if is_hosted else "/docs",
    redoc_url=None if is_hosted else "/redoc",
    openapi_url=None if is_hosted else "/openapi.json",
)

@app.exception_handler(RequestValidationError)
async def request_validation_error(request: Request, exception: RequestValidationError):
    # Validation messages should never echo passwords, OTPs or other submitted values.
    errors = [
        {key: value for key, value in error.items() if key in {"type", "loc", "msg"}}
        for error in exception.errors()
    ]
    return JSONResponse({"detail": errors}, status_code=422)


@app.exception_handler(OperationalError)
async def database_operation_error(request: Request, exception: OperationalError):
    driver_error = exception.orig
    error_code = getattr(driver_error, "sqlstate", None) or getattr(driver_error, "pgcode", None)
    logger.warning(
        "Database operation unavailable on %s (%s)",
        request.method,
        error_code or type(driver_error).__name__,
    )
    return JSONResponse(
        {"detail": "Database temporarily unavailable. Please try again."},
        status_code=503,
    )


cors_origins_env = os.getenv("CORS_ORIGINS", "")
if cors_origins_env:
    allow_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
elif is_hosted:
    allow_origins = ["https://krishimarket-frontend.onrender.com"]
else:
    allow_origins = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=[
        "Authorization",
        "Content-Type",
        "Accept",
        "Origin",
        "X-Requested-With",
    ],
)

# Apply security middleware (order matters: outermost runs first)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestSizeLimitMiddleware, max_body_bytes=6 * 1024 * 1024)

# ── Routers ──────────────────────────────────────────────────────────

app.include_router(auth_router.router)
app.include_router(lots_router.router)
app.include_router(offers_router.router)
app.include_router(transactions_router.router)
app.include_router(disputes_router.router)
app.include_router(prices_router.router)
app.include_router(forecast_router.router)
app.include_router(ratings_router.router)
app.include_router(verification_router.router)
app.include_router(notifications_router.router)
app.include_router(price_alerts_router.router)
app.include_router(translation_router.router)
app.include_router(voice_router.router)
app.include_router(tts_router.router)

# ── Static file serving for uploads (local dev) ──────────────────────

tts_upload_dir = UPLOAD_DIR / "tts"
tts_upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads/tts", StaticFiles(directory=str(tts_upload_dir)), name="tts-uploads")

# ── Background scheduler ────────────────────────────────────────────

scheduler = BackgroundScheduler()
scheduler.add_job(sync_prices, "interval", days=1, id="daily_price_sync")
scheduler.add_job(cleanup_rate_limits, "interval", minutes=5, id="rate_limit_cleanup")


@app.on_event("startup")
def start_scheduler():
    if not is_hosted:
        try:
            from app.demo_accounts import seed

            seed()
        except Exception:
            pass
    try:
        scheduler.start()
    except Exception:
        pass


@app.on_event("shutdown")
def stop_scheduler():
    try:
        scheduler.shutdown()
    except Exception:
        pass


# ── Root endpoints ───────────────────────────────────────────────────

@app.get("/")
def read_root():
    return {
        "status": "ok",
        "service": "KrishiMarket API",
        "docs": app.docs_url,
    }

@app.get("/health")
def health_check():
    try:
        db = SessionLocal()
        try:
            db.execute(text("SELECT 1"))
        finally:
            db.close()
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        logger.error("Health check database probe failed: %s", exc)
        return JSONResponse({"status": "degraded", "database": "unavailable"}, status_code=503)


# ── Admin endpoints ─────────────────────────────────────────────────

@app.post("/admin/sync-prices")
def trigger_price_sync(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    try:
        count = sync_prices()
        return {"status": "ok", "records_processed": count}
    except Exception as e:
        raise HTTPException(status_code=503, detail="Price synchronization failed") from e


@app.post("/admin/backfill-prices")
def trigger_backfill(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    try:
        count = backfill_prices()
        return {"status": "ok", "records_processed": count}
    except Exception as e:
        raise HTTPException(status_code=503, detail="Price backfill failed") from e
