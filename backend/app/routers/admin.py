from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from ..auth import create_access_token, get_current_admin, verify_password
from ..database import get_db
from ..models import AdminUser, Category, NewsletterSubscriber, Order, Product
from ..schemas import (
    AdminLoginRequest,
    AdminTokenResponse,
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    CustomerSummary,
    OrderOut,
    OrderStatusUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
)
from .products import serialize_product

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post("/login", response_model=AdminTokenResponse)
def admin_login(payload: AdminLoginRequest, db: Session = Depends(get_db)):
    admin = db.query(AdminUser).filter(AdminUser.email == payload.email.strip().lower()).first()
    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token(admin.email)
    return AdminTokenResponse(
        access_token=token,
        admin_email=admin.email,
        admin_name=admin.full_name,
    )


@router.get("/dashboard")
def admin_dashboard_metrics(
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    total_products = db.query(Product).count()
    low_stock_products = db.query(Product).filter(Product.stock <= 5, Product.is_active.is_(True)).count()
    total_orders = db.query(Order).count()
    pending_orders = db.query(Order).filter(Order.status == "pending").count()
    revenue = db.query(func.coalesce(func.sum(Order.total_bdt), 0)).filter(Order.status != "cancelled").scalar()
    subscribers = db.query(NewsletterSubscriber).count()
    return {
        "total_products": total_products,
        "low_stock_products": low_stock_products,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_revenue_bdt": int(revenue or 0),
        "newsletter_subscribers": subscribers,
    }


@router.get("/products", response_model=List[ProductOut])
def admin_list_products(
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    products = db.query(Product).options(joinedload(Product.category)).order_by(Product.id.desc()).all()
    return [serialize_product(p) for p in products]


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(
    payload: ProductCreate,
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if db.query(Product).filter(Product.slug == payload.slug).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Product slug already exists")

    data = payload.model_dump()
    data["pot_options"] = [opt.model_dump() for opt in payload.pot_options]
    prod = Product(**data)
    db.add(prod)
    db.commit()
    db.refresh(prod)
    loaded = db.query(Product).options(joinedload(Product.category)).filter(Product.id == prod.id).first()
    return serialize_product(loaded)


@router.put("/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: int,
    payload: ProductUpdate,
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    updates = payload.model_dump(exclude_unset=True)
    if "pot_options" in updates and updates["pot_options"] is not None:
        updates["pot_options"] = [
            opt.model_dump() if hasattr(opt, "model_dump") else opt for opt in updates["pot_options"]
        ]
    for key, value in updates.items():
        setattr(prod, key, value)

    db.commit()
    loaded = db.query(Product).options(joinedload(Product.category)).filter(Product.id == prod.id).first()
    return serialize_product(loaded)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(
    product_id: int,
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    db.delete(prod)
    db.commit()
    return None


@router.get("/categories", response_model=List[CategoryOut])
def admin_list_categories(
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    cats = db.query(Category).order_by(Category.sort_order.asc(), Category.id.asc()).all()
    out = []
    for cat in cats:
        count = db.query(Product).filter(Product.category_id == cat.id).count()
        out.append(
            CategoryOut(
                id=cat.id,
                slug=cat.slug,
                name_en=cat.name_en,
                name_bn=cat.name_bn,
                description_en=cat.description_en,
                description_bn=cat.description_bn,
                image_url=cat.image_url,
                sort_order=cat.sort_order,
                product_count=count,
            )
        )
    return out


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(
    payload: CategoryCreate,
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if db.query(Category).filter(Category.slug == payload.slug).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category slug already exists")
    cat = Category(**payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return CategoryOut(
        id=cat.id,
        slug=cat.slug,
        name_en=cat.name_en,
        name_bn=cat.name_bn,
        description_en=cat.description_en,
        description_bn=cat.description_bn,
        image_url=cat.image_url,
        sort_order=cat.sort_order,
        product_count=0,
    )


@router.put("/categories/{category_id}", response_model=CategoryOut)
def admin_update_category(
    category_id: int,
    payload: CategoryUpdate,
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(cat, key, value)
    db.commit()
    db.refresh(cat)
    count = db.query(Product).filter(Product.category_id == cat.id).count()
    return CategoryOut(
        id=cat.id,
        slug=cat.slug,
        name_en=cat.name_en,
        name_bn=cat.name_bn,
        description_en=cat.description_en,
        description_bn=cat.description_bn,
        image_url=cat.image_url,
        sort_order=cat.sort_order,
        product_count=count,
    )


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_category(
    category_id: int,
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    db.delete(cat)
    db.commit()
    return None


@router.get("/orders", response_model=List[OrderOut])
def admin_list_orders(
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return db.query(Order).options(joinedload(Order.items)).order_by(Order.created_at.desc()).all()


@router.patch("/orders/{order_id}", response_model=OrderOut)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    order.status = payload.status
    if payload.payment_status:
        order.payment_status = payload.payment_status
    db.commit()
    db.refresh(order)
    return order


@router.get("/customers", response_model=List[CustomerSummary])
def admin_list_customers(
    _admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    grouped = {}
    for o in orders:
        key = o.phone
        if key not in grouped:
            grouped[key] = {
                "customer_name": o.customer_name,
                "phone": o.phone,
                "district": o.district,
                "area": o.area,
                "order_count": 0,
                "total_spent_bdt": 0,
                "last_order_at": o.created_at,
            }
        grouped[key]["order_count"] += 1
        if o.status != "cancelled":
            grouped[key]["total_spent_bdt"] += o.total_bdt
    return list(grouped.values())
