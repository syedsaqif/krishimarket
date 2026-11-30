"""End-to-end checks for the OTP-gated authentication flows."""

from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, patch
import os
import sys
import tempfile
import unittest
from pathlib import Path


class OtpAuthenticationFlowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_dir = tempfile.TemporaryDirectory()
        database_path = Path(cls.temp_dir.name, "otp-flow.db").as_posix()
        os.environ["ENVIRONMENT"] = "development"
        os.environ["SMS_API_KEY"] = ""

        backend_dir = Path(__file__).resolve().parents[1]
        sys.path.insert(0, str(backend_dir))
        from fastapi.testclient import TestClient
        from sqlalchemy import create_engine
        from sqlalchemy.orm import sessionmaker
        from app.database import Base, get_db
        from app.main import app

        cls.engine = create_engine(
            f"sqlite:///{database_path}",
            connect_args={"check_same_thread": False},
        )
        Base.metadata.create_all(bind=cls.engine)
        cls.TestingSessionLocal = sessionmaker(
            autocommit=False, autoflush=False, bind=cls.engine
        )

        def _get_test_db():
            db = cls.TestingSessionLocal()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = _get_test_db
        cls.app = app
        cls.client = TestClient(app)

    @classmethod
    def tearDownClass(cls):
        from app.database import get_db
        cls.app.dependency_overrides.pop(get_db, None)
        cls.client.close()
        cls.engine.dispose()
        cls.temp_dir.cleanup()

    def setUp(self):
        from app.rate_limiter import _SlidingWindowLimiter
        limiter = patch("app.rate_limiter._limiter", _SlidingWindowLimiter())
        limiter.start()
        self.addCleanup(limiter.stop)

    def test_failed_delivery_retry_and_failed_resend(self):
        from app.models import OtpRequest
        phone = "9876500123"
        email = "retry@example.com"
        request = {"phone": phone, "email": email, "purpose": "signup"}
        with patch("app.routers.auth.send_otp_sms", new_callable=AsyncMock) as send:
            send.side_effect = [False, True, False]
            failed = self.client.post("/auth/otp/request", json=request)
            self.assertEqual(failed.status_code, 502)
            code = self.request_signup_otp(phone, email)
            cooldown = self.client.post("/auth/otp/request", json=request)
            self.assertEqual(cooldown.status_code, 429)
            self.assertGreater(cooldown.json()["detail"]["retry_after_seconds"], 0)
            with self.TestingSessionLocal.begin() as db:
                record = db.query(OtpRequest).filter_by(phone_number=phone).one()
                record.created_at = datetime.now(timezone.utc) - timedelta(seconds=65)
            from app.rate_limiter import _SlidingWindowLimiter
            with patch("app.rate_limiter._limiter", _SlidingWindowLimiter()):
                self.assertEqual(self.client.post("/auth/otp/request", json=request).status_code, 502)
        details = dict(request, name="Test Buyer", role="buyer", password="Password1", otp=code)
        self.assertEqual(self.client.post("/auth/otp/verify", json=details).status_code, 200)
        self.assertEqual(self.client.post("/auth/otp/verify", json=details).status_code, 400)

    def test_duplicate_phone_login_during_delivery_sends_one_sms(self):
        phone = "9876500125"
        self.create_user(phone, "duplicate@example.com")
        request = {"phone": phone, "purpose": "login"}

        async def receive_sms(number, code):
            duplicate = self.client.post("/auth/otp/request", json=request)
            self.assertEqual(duplicate.status_code, 429)
            return True

        with patch("app.routers.auth.send_otp_sms", side_effect=receive_sms) as send:
            challenge = self.client.post("/auth/otp/request", json=request)
            self.assertEqual(challenge.status_code, 200)
            send.assert_awaited_once()
        completed = self.client.post("/auth/otp/verify", json=dict(request, otp=challenge.json()["dev_otp"]))
        self.assertIn("access_token", completed.json())

    def test_phone_login_and_password_recovery(self):
        from app.models import OtpRequest, OtpPurpose
        phone = "9876500124"
        self.create_user(phone, "recovery@example.com")
        request = {"phone": phone, "purpose": "login"}
        challenge = self.client.post("/auth/otp/request", json=request)
        self.assertEqual(challenge.status_code, 200)
        with self.TestingSessionLocal.begin() as db:
            record = db.query(OtpRequest).filter_by(phone_number=phone, purpose=OtpPurpose.login).one()
            record.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
        expired = dict(request, otp=challenge.json()["dev_otp"])
        self.assertEqual(self.client.post("/auth/otp/verify", json=expired).status_code, 400)
        reset = self.client.post("/auth/password/forgot", json={"phone": phone})
        result = self.client.post("/auth/password/reset", json={
            "phone": phone, "otp": reset.json()["dev_otp"], "new_password": "Changed123"
        })
        self.assertEqual(result.status_code, 200)

    def request_signup_otp(self, phone: str, email: str) -> str:
        response = self.client.post(
            "/auth/otp/request",
            json={"phone": phone, "email": email, "purpose": "signup"},
        )
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()["dev_otp"]

    def create_user(self, phone: str, email: str, password: str = "Password1") -> dict:
        otp = self.request_signup_otp(phone, email)
        response = self.client.post(
            "/auth/otp/verify",
            json={
                "phone": phone,
                "otp": otp,
                "purpose": "signup",
                "name": "OTP Test Farmer",
                "email": email,
                "password": password,
                "role": "farmer",
            },
        )
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def test_signup_requires_a_code_and_marks_phone_verified(self):
        details = {
            "phone": "+91 98765 43210",
            "name": "OTP Test Farmer",
            "email": "signup@example.com",
            "password": "Password1",
            "role": "farmer",
        }
        unverified = self.client.post("/auth/register", json=details)
        self.assertEqual(unverified.status_code, 422)

        token = self.create_user(details["phone"], details["email"])["access_token"]
        me = self.client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(me.status_code, 200, me.text)
        self.assertTrue(me.json()["phone_verified"])
        self.assertEqual(me.json()["phone"], "9876543210")

    def test_password_login_returns_a_challenge_not_a_session(self):
        phone = "9876543211"
        email = "login@example.com"
        self.create_user(phone, email)

        challenge = self.client.post(
            "/auth/login",
            json={"email": email, "password": "Password1"},
        )
        self.assertEqual(challenge.status_code, 200, challenge.text)
        self.assertNotIn("access_token", challenge.json())
        self.assertEqual(challenge.json()["phone"], phone)

        completed = self.client.post(
            "/auth/otp/verify",
            json={
                "phone": phone,
                "otp": challenge.json()["dev_otp"],
                "purpose": "login",
            },
        )
        self.assertEqual(completed.status_code, 200, completed.text)
        self.assertIn("access_token", completed.json())


if __name__ == "__main__":
    unittest.main()
