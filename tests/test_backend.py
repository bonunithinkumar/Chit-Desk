import os
import unittest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.connection import Base, get_db
from app.main import app
from app.utils.phone_utils import normalize_phone_number, generate_whatsapp_link

# Use StaticPool with sqlite:///:memory: so the connection is shared across threads and stays alive
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

class TestChitDeskBackend(unittest.TestCase):

    def setUp(self):
        Base.metadata.create_all(bind=engine)

    def tearDown(self):
        Base.metadata.drop_all(bind=engine)

    def test_phone_normalization(self):
        self.assertEqual(normalize_phone_number("+91 98765-43210"), "919876543210")
        self.assertEqual(normalize_phone_number("98765 43210"), "9876543210")
        link = generate_whatsapp_link("+91 98765-43210", "Hello Ravi")
        self.assertIn("https://wa.me/919876543210?text=Hello%20Ravi", link)

    def test_full_business_workflow(self):
        # 1. Create Members
        m1_res = client.post("/api/members", json={"name": "Ravi Kumar", "phone": "+91 9876543210"})
        self.assertEqual(m1_res.status_code, 201)
        m1_id = m1_res.json()["id"]

        m2_res = client.post("/api/members", json={"name": "Sita Lakshmi", "phone": "+91 9123456789"})
        self.assertEqual(m2_res.status_code, 201)
        m2_id = m2_res.json()["id"]

        # 2. Create Chit Groups & Assign Members
        c1_res = client.post("/api/chits", json={"name": "Gold Chit", "active": True, "member_ids": [m1_id, m2_id]})
        self.assertEqual(c1_res.status_code, 201)
        c1_id = c1_res.json()["id"]

        c2_res = client.post("/api/chits", json={"name": "Festival Chit", "active": True, "member_ids": [m1_id]})
        self.assertEqual(c2_res.status_code, 201)
        c2_id = c2_res.json()["id"]

        c3_res = client.post("/api/chits", json={"name": "Savings Chit", "active": True, "member_ids": [m2_id]})
        self.assertEqual(c3_res.status_code, 201)
        c3_id = c3_res.json()["id"]

        # 3. Save Monthly Amounts for July 2026
        amt_res = client.post("/api/monthly-amounts", json={
            "month": "July 2026",
            "amounts": [
                {"chit_id": c1_id, "amount": 4200},
                {"chit_id": c2_id, "amount": 3800},
                {"chit_id": c3_id, "amount": 2500}
            ]
        })
        self.assertEqual(amt_res.status_code, 200)

        # 4. Check Calculation Summary for July 2026
        sum_res = client.get("/api/summary/July 2026")
        self.assertEqual(sum_res.status_code, 200)
        summaries = sum_res.json()
        self.assertEqual(len(summaries), 2)  # Both Ravi and Sita have active chit amounts

        ravi_summary = next(s for s in summaries if s["member_name"] == "Ravi Kumar")
        self.assertEqual(ravi_summary["total_amount"], 8000)  # 4200 + 3800
        self.assertEqual(len(ravi_summary["chits"]), 2)

        sita_summary = next(s for s in summaries if s["member_name"] == "Sita Lakshmi")
        self.assertEqual(sita_summary["total_amount"], 6700)  # 4200 + 2500

        # 5. Check Messages Generation for July 2026
        msg_res = client.get("/api/messages/July 2026")
        self.assertEqual(msg_res.status_code, 200)
        messages = msg_res.json()
        self.assertEqual(len(messages), 2)

        ravi_msg = next(m for m in messages if m["member_name"] == "Ravi Kumar")
        self.assertIn("Gold Chit - ₹4200", ravi_msg["message_text"])
        self.assertIn("Festival Chit - ₹3800", ravi_msg["message_text"])
        self.assertIn("Total Amount: ₹8000", ravi_msg["message_text"])
        self.assertEqual(ravi_msg["normalized_phone"], "919876543210")
        self.assertIn("wa.me/919876543210", ravi_msg["whatsapp_link"])

if __name__ == "__main__":
    unittest.main()
