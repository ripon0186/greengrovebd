from datetime import datetime, timezone
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Order, OrderItem, Product
from ..schemas import OrderCreate, OrderOut

router = APIRouter(tags=["Orders"])


def calculate_delivery_charge(district: str, subtotal: int) -> int:
    if subtotal >= 3500:
        return 0
    normalized = district.strip().lower()
    if "dhaka" in normalized or "ঢাকা" in normalized:
        return 90
    return 180


def generate_order_code(db: Session) -> str:
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    for _ in range(10):
        suffix = secrets.token_hex(2).upper()
        code = f"GG-{date_part}-{suffix}"
        if not db.query(Order).filter(Order.order_code == code).first():
            return code
    return f"GG-{date_part}-{secrets.token_hex(4).upper()}"


@router.post("/orders", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    subtotal = 0
    order_items = []

    for item in payload.items:
        prod = db.query(Product).filter(Product.id == item.product_id, Product.is_active.is_(True)).first()
        if not prod:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product ID {item.product_id} is unavailable.",
            )
        if prod.stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for {prod.name_en}. Available: {prod.stock}.",
            )

        pot_name = "Standard Ceramic"
        pot_delta = 0
        if item.pot_option_id and prod.pot_options:
            for opt in prod.pot_options:
                if opt.get("id") == item.pot_option_id:
                    pot_name = opt.get("name_en", pot_name)
                    pot_delta = int(opt.get("price_delta", 0))
                    break

        unit_price = max(100, prod.price_bdt + pot_delta)
        line_total = unit_price * item.quantity
        subtotal += line_total

        prod.stock -= item.quantity

        order_items.append(
            OrderItem(
                product_id=prod.id,
                product_name_en=prod.name_en,
                product_name_bn=prod.name_bn,
                pot_option=pot_name,
                unit_price_bdt=unit_price,
                quantity=item.quantity,
                line_total_bdt=line_total,
            )
        )

    delivery = calculate_delivery_charge(payload.district, subtotal)
    total = subtotal + delivery
    order_code = generate_order_code(db)

    order = Order(
        order_code=order_code,
        customer_name=payload.customer_name.strip(),
        phone=payload.phone.strip(),
        address=payload.address.strip(),
        district=payload.district.strip(),
        area=payload.area.strip(),
        instructions=payload.instructions.strip(),
        payment_method=payload.payment_method,
        payment_status="unpaid",
        status="pending",
        subtotal_bdt=subtotal,
        delivery_bdt=delivery,
        total_bdt=total,
        items=order_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    loaded = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order.id).first()
    return loaded


@router.get("/orders/{order_code}", response_model=OrderOut)
def get_order_by_code(order_code: str, db: Session = Depends(get_db)):
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.order_code == order_code.strip().upper())
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order
