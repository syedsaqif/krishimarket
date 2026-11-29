"""Regression checks against a disposable marketplace database."""

import io
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import sessionmaker

from app.auth import _signing_key, create_access_token
from app.database import Base, get_db
from app.main import app
from app.models import Lot, LotStatus, Offer, OfferStatus, PriceRecord, Transaction, User, UserRole


class MarketplaceAuditTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        folder = Path(self.directory.name)
        engine = create_engine(f"sqlite:///{(folder / 'market.db').as_posix()}")
        self.addCleanup(engine.dispose)
        Base.metadata.create_all(engine)
        self.sessions = sessionmaker(bind=engine)

        def isolated_db():
            with self.sessions() as session:
                yield session

        app.dependency_overrides[get_db] = isolated_db
        self.addCleanup(app.dependency_overrides.pop, get_db, None)
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        for module in ("app.routers.verification", "app.services.storage_service"):
            location = patch(f"{module}.UPLOAD_DIR", folder)
            location.start()
            self.addCleanup(location.stop)

        with self.sessions.begin() as db:
            for index, role in enumerate((UserRole.farmer, UserRole.buyer, UserRole.buyer, UserRole.admin), 1):
                db.add(User(
                    id=index, name=f"Test account {index}", phone=f"98765000{index:02d}",
                    email=f"account{index}@example.com", password_hash="unused", role=role,
                ))
            db.flush()
            db.add(Lot(
                id=1, farmer_id=1, commodity="Onion", quantity_kg=100,
                asking_price_per_kg=20, quality_grade="A", district="Nashik", state="Maharashtra",
            ))

    def headers(self, user_id):
        return {"Authorization": f"Bearer {create_access_token({'sub': str(user_id)})}"}

    def test_concurrent_acceptance_creates_one_transaction(self):
        for buyer in (2, 3):
            response = self.client.post("/offers", json={"lot_id": 1, "offered_price_per_kg": 21}, headers=self.headers(buyer))
            self.assertEqual(response.status_code, 200, response.text)

        def accept(offer_id):
            with TestClient(app) as client:
                return client.patch(f"/offers/{offer_id}/accept", headers=self.headers(1)).status_code

        with ThreadPoolExecutor(2) as executor:
            self.assertEqual(sorted(executor.map(accept, (1, 2))), [200, 400])

        with self.sessions() as db:
            self.assertEqual(db.query(Transaction).count(), 1)
            self.assertEqual(db.get(Lot, 1).status, LotStatus.reserved)
            self.assertCountEqual(
                [offer.status for offer in db.query(Offer).all()],
                [OfferStatus.accepted, OfferStatus.rejected],
            )

    def test_verification_document_owner_and_admin_can_read(self):
        photo = io.BytesIO()
        Image.new("RGB", (12, 12), "green").save(photo, "PNG")
        response = self.client.post(
            "/verification/apply",
            data={"business_name": "Test business"},
            files={"id_document": ("sample.png", photo.getvalue(), "image/png")},
            headers=self.headers(2),
        )
        self.assertEqual(response.status_code, 200, response.text)
        record = response.json()
        url = f"/verification/requests/{record['id']}/document"
        self.assertEqual(self.client.get(record["id_document_url"]).status_code, 401)
        self.assertEqual(self.client.get(url, headers=self.headers(3)).status_code, 403)
        for account in (2, 4):
            response = self.client.get(url, headers=self.headers(account))
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.headers["content-type"], "image/webp")

    def test_hosted_otp_without_provider_fails_without_exposing_code(self):
        with patch.dict(os.environ, {"RENDER": "true"}), patch("app.services.otp_service.SMS_API_KEY", ""):
            response = self.client.post("/auth/otp/request", json={"phone": "9876500002", "purpose": "login"})
        self.assertEqual(response.status_code, 502)
        self.assertNotIn("dev_otp", response.json())

    def test_transaction_payment_rating_and_notifications(self):
        def call(method, path, user, data=None):
            response = self.client.request(method, path, json=data, headers=self.headers(user))
            self.assertEqual(response.status_code, 200, response.text)
            return response.json()

        lot = call("POST", "/lots", 1, {
            "commodity": "Wheat", "quantity_kg": 80, "quality_grade": "A",
            "asking_price_per_kg": 25, "district": "Nashik", "state": "Maharashtra",
        })
        offer = call("POST", "/offers", 2, {"lot_id": lot["id"], "offered_price_per_kg": 26})
        call("PATCH", f"/offers/{offer['id']}/accept", 1)
        transactions = call("GET", "/transactions", 2)
        transaction_id = transactions[0]["id"]
        call("PATCH", f"/transactions/{transaction_id}/payment-status", 2, {"payment_status": "paid"})
        call("POST", f"/transactions/{transaction_id}/ratings", 2, {"rating_value": 5, "comment": "As described"})
        self.assertEqual(call("GET", "/users/1/ratings", 2)["average_rating"], 5)
        self.assertGreater(call("GET", "/notifications/unread-count", 1)["unread_count"], 0)
        call("PATCH", "/notifications/read-all", 1)
        self.assertEqual(call("GET", "/notifications/unread-count", 1)["unread_count"], 0)

    def test_price_query_limits_dates_and_rows(self):
        with self.sessions.begin() as db:
            for offset in range(4):
                for market in ("East", "West"):
                    db.add(PriceRecord(
                        state="Maharashtra", district="Nashik", market=market,
                        commodity="Onion", arrival_date=datetime(2026, 11, 25) + timedelta(days=offset),
                        modal_price=2250,
                    ))
        response = self.client.get("/prices", params={"commodity": "onion", "days": 2, "limit": 3})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(len(response.json()), 3)
        self.assertEqual({row["arrival_date"][:10] for row in response.json()}, {"2026-11-27", "2026-11-28"})

    def test_nonexistent_hub_is_rejected_before_creating_lot(self):
        result = self.client.post("/lots", headers=self.headers(1), json={
            "commodity": "Wheat", "quantity_kg": 80, "quality_grade": "A",
            "asking_price_per_kg": 25, "district": "Nashik", "state": "Maharashtra",
            "hub_id": 999,
        })
        self.assertEqual(result.status_code, 422)
        with self.sessions() as db:
            self.assertEqual(db.query(Lot).count(), 1)


    def test_health_returns_service_unavailable_when_database_is_down(self):
        db_error = OperationalError(None, None, ConnectionError("offline"))
        with patch("app.main.SessionLocal", side_effect=db_error):
            response = self.client.get("/health")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"status": "degraded", "database": "unavailable"})

    def test_listings_returns_service_unavailable_when_database_is_down(self):
        def offline_db():
            raise OperationalError(None, None, ConnectionError("offline"))

        app.dependency_overrides[get_db] = offline_db
        response = self.client.get("/lots")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"detail": "Database temporarily unavailable. Please try again."})

    def test_render_signing_key_preserves_private_keys_and_rejects_dev_default(self):
        blueprint_key = "local-blueprint-test-key-for-hosted-mode"
        with patch.dict(os.environ, {
            "RENDER": "true",
            "SECRET_KEY": "dev-secret-key-change-me",
            "KRISHIMARKET_SIGNING_KEY": blueprint_key,
        }):
            self.assertEqual(_signing_key(), blueprint_key)
            os.environ["SECRET_KEY"] = "existing-private-key-for-local-test"
            self.assertEqual(_signing_key(), os.environ["SECRET_KEY"])
            os.environ["SECRET_KEY"] = ""
            os.environ["KRISHIMARKET_SIGNING_KEY"] = ""
            with self.assertRaises(RuntimeError):
                _signing_key()
