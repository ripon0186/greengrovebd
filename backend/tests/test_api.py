import os
import sys
from pathlib import Path

os.environ["DATABASE_URL"] = "sqlite:///./test_green_grove.db"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient
from app.main import app
from app.database import Base, engine


def setup_module():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def teardown_module():
    Base.metadata.drop_all(bind=engine)
    engine.dispose()
    db_path = Path("test_green_grove.db")
    if db_path.exists():
        db_path.unlink()


def test_catalog_and_checkout_and_admin_flow():
    with TestClient(app) as client:
        # 1. Health
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["brand"] == "GREEN GROVE BD"

        # 2. Categories & Products seeded
        cats = client.get("/api/v1/categories")
        assert cats.status_code == 200
        assert len(cats.json()) == 11

        prods = client.get("/api/v1/products")
        assert prods.status_code == 200
        items = prods.json()
        assert len(items) >= 10
        first = items[0]

        # 3. Product detail
        detail = client.get(f"/api/v1/products/{first['slug']}")
        assert detail.status_code == 200
        assert "related_products" in detail.json()

        # 4. Payment gateway guard: reject unintegrated bkash
        bad_order = client.post(
            "/api/v1/orders",
            json={
                "customer_name": "Test Customer",
                "phone": "01711000000",
                "address": "House 12, Road 4, Gulshan 1",
                "district": "Dhaka",
                "area": "Gulshan",
                "payment_method": "bkash",
                "items": [{"product_id": first["id"], "quantity": 1}],
            },
        )
        assert bad_order.status_code == 422

        # 5. Valid COD order creates unique GG-* code & decrements stock
        initial_stock = first["stock"]
        order_res = client.post(
            "/api/v1/orders",
            json={
                "customer_name": "Amina Karim",
                "phone": "01711223344",
                "address": "Apartment 4B, Road 11, Banani",
                "district": "Dhaka",
                "area": "Banani",
                "instructions": "Call upon arrival",
                "payment_method": "cod",
                "items": [{"product_id": first["id"], "quantity": 2}],
            },
        )
        assert order_res.status_code == 201
        order_data = order_res.json()
        assert order_data["order_code"].startswith("GG-")
        assert order_data["subtotal_bdt"] == first["price_bdt"] * 2

        # 6. Admin route protection
        unauth = client.get("/api/v1/admin/orders")
        assert unauth.status_code == 401

        login = client.post(
            "/api/v1/admin/login",
            json={"email": "admin@greengrovebd.com", "password": "GreenGrove@2026"},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 7. Admin updates order status & checks product stock decremented
        orders_list = client.get("/api/v1/admin/orders", headers=headers)
        assert orders_list.status_code == 200
        assert len(orders_list.json()) >= 1

        upd = client.patch(
            f"/api/v1/admin/orders/{order_data['id']}",
            json={"status": "confirmed"},
            headers=headers,
        )
        assert upd.status_code == 200
        assert upd.json()["status"] == "confirmed"

        prod_after = client.get(f"/api/v1/products/{first['slug']}").json()
        assert prod_after["stock"] == initial_stock - 2

        # 8. Newsletter
        sub = client.post("/api/v1/newsletter", json={"email": "luxury@dhaka.bd", "language": "bn"})
        assert sub.status_code == 201
