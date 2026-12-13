from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from .database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(120), unique=True, nullable=False, index=True)
    name_en = Column(String(160), nullable=False)
    name_bn = Column(String(160), nullable=False)
    description_en = Column(Text, default="", nullable=False)
    description_bn = Column(Text, default="", nullable=False)
    image_url = Column(String(500), default="", nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    products = relationship("Product", back_populates="category")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(160), unique=True, nullable=False, index=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)

    name_en = Column(String(200), nullable=False)
    name_bn = Column(String(200), nullable=False)
    botanical_name = Column(String(200), default="Epipremnum aureum", nullable=False)
    short_desc_en = Column(String(400), nullable=False)
    short_desc_bn = Column(String(400), nullable=False)
    description_en = Column(Text, nullable=False)
    description_bn = Column(Text, nullable=False)

    price_bdt = Column(Integer, nullable=False)
    compare_at_bdt = Column(Integer, nullable=True)
    stock = Column(Integer, default=15, nullable=False)
    is_featured = Column(Boolean, default=False, nullable=False)
    is_bestseller = Column(Boolean, default=False, nullable=False)
    is_new_arrival = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    plant_size_en = Column(String(120), default="Medium (8–12 in trailing)", nullable=False)
    plant_size_bn = Column(String(120), default="মাঝারি (৮–১২ ইঞ্চি ঝুলন্ত)", nullable=False)
    pot_options = Column(JSON, default=list, nullable=False)  # list of {id, name_en, name_bn, price_delta}
    light_req_en = Column(String(200), default="Bright, indirect light", nullable=False)
    light_req_bn = Column(String(200), default="উজ্জ্বল পরোক্ষ আলো", nullable=False)
    water_req_en = Column(String(200), default="When top 1–2 in soil feels dry", nullable=False)
    water_req_bn = Column(String(200), default="উপরের ১–২ ইঞ্চি মাটি শুকালে", nullable=False)
    humidity_en = Column(String(120), default="45% – 70% RH", nullable=False)
    humidity_bn = Column(String(120), default="৪৫% – ৭০% আর্দ্রতা", nullable=False)
    pet_friendly = Column(Boolean, default=False, nullable=False)

    images = Column(JSON, default=list, nullable=False)  # list of URLs
    rating_avg = Column(Float, default=4.9, nullable=False)
    review_count = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    category = relationship("Category", back_populates="products")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    customer_name = Column(String(120), nullable=False)
    location = Column(String(120), default="Dhaka", nullable=False)
    rating = Column(Integer, default=5, nullable=False)
    comment_en = Column(Text, nullable=False)
    comment_bn = Column(Text, default="", nullable=False)
    is_featured = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    product = relationship("Product", back_populates="reviews")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_code = Column(String(40), unique=True, nullable=False, index=True)
    customer_name = Column(String(160), nullable=False)
    phone = Column(String(40), nullable=False, index=True)
    address = Column(Text, nullable=False)
    district = Column(String(100), nullable=False)
    area = Column(String(120), nullable=False)
    instructions = Column(Text, default="", nullable=False)
    payment_method = Column(String(40), default="cod", nullable=False)  # cod | bkash_manual_unavailable | ...
    payment_status = Column(String(40), default="unpaid", nullable=False)
    status = Column(String(40), default="pending", nullable=False)  # pending | confirmed | packed | shipped | delivered | cancelled

    subtotal_bdt = Column(Integer, nullable=False)
    delivery_bdt = Column(Integer, nullable=False)
    total_bdt = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    product_name_en = Column(String(200), nullable=False)
    product_name_bn = Column(String(200), nullable=False)
    pot_option = Column(String(120), default="Standard Ceramic", nullable=False)
    unit_price_bdt = Column(Integer, nullable=False)
    quantity = Column(Integer, nullable=False)
    line_total_bdt = Column(Integer, nullable=False)

    order = relationship("Order", back_populates="items")


class NewsletterSubscriber(Base):
    __tablename__ = "newsletter_subscribers"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(200), unique=True, nullable=False, index=True)
    language = Column(String(10), default="en", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class AdminUser(Base):
    __tablename__ = "admin_users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(200), unique=True, nullable=False, index=True)
    full_name = Column(String(160), default="Green Grove Curator", nullable=False)
    password_hash = Column(String(300), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
