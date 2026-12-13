from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class PotOption(BaseModel):
    id: str
    name_en: str
    name_bn: str
    price_delta: int = 0


class CategoryBase(BaseModel):
    slug: str = Field(..., min_length=2, max_length=120)
    name_en: str = Field(..., min_length=2, max_length=160)
    name_bn: str = Field(..., min_length=2, max_length=160)
    description_en: str = ""
    description_bn: str = ""
    image_url: str = ""
    sort_order: int = 0


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    slug: Optional[str] = None
    name_en: Optional[str] = None
    name_bn: Optional[str] = None
    description_en: Optional[str] = None
    description_bn: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: Optional[int] = None


class CategoryOut(CategoryBase):
    id: int
    product_count: int = 0

    model_config = {"from_attributes": True}


class ReviewOut(BaseModel):
    id: int
    product_id: int
    customer_name: str
    location: str
    rating: int
    comment_en: str
    comment_bn: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ReviewCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    location: str = Field(default="Dhaka", max_length=120)
    rating: int = Field(default=5, ge=1, le=5)
    comment_en: str = Field(..., min_length=4, max_length=1200)
    comment_bn: str = ""


class ProductBase(BaseModel):
    slug: str = Field(..., min_length=2, max_length=160)
    category_id: Optional[int] = None
    name_en: str = Field(..., min_length=2, max_length=200)
    name_bn: str = Field(..., min_length=2, max_length=200)
    botanical_name: str = "Epipremnum aureum"
    short_desc_en: str
    short_desc_bn: str
    description_en: str
    description_bn: str
    price_bdt: int = Field(..., gt=0)
    compare_at_bdt: Optional[int] = Field(default=None, gt=0)
    stock: int = Field(default=10, ge=0)
    is_featured: bool = False
    is_bestseller: bool = False
    is_new_arrival: bool = False
    is_active: bool = True
    plant_size_en: str = "Medium (8–12 in trailing)"
    plant_size_bn: str = "মাঝারি (৮–১২ ইঞ্চি ঝুলন্ত)"
    pot_options: List[PotOption] = []
    light_req_en: str = "Bright, indirect light"
    light_req_bn: str = "উজ্জ্বল পরোক্ষ আলো"
    water_req_en: str = "When top 1–2 in soil feels dry"
    water_req_bn: str = "উপরের ১–২ ইঞ্চি মাটি শুকালে"
    humidity_en: str = "45% – 70% RH"
    humidity_bn: str = "৪৫% – ৭০% আর্দ্রতা"
    pet_friendly: bool = False
    images: List[str] = []


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    slug: Optional[str] = None
    category_id: Optional[int] = None
    name_en: Optional[str] = None
    name_bn: Optional[str] = None
    botanical_name: Optional[str] = None
    short_desc_en: Optional[str] = None
    short_desc_bn: Optional[str] = None
    description_en: Optional[str] = None
    description_bn: Optional[str] = None
    price_bdt: Optional[int] = Field(default=None, gt=0)
    compare_at_bdt: Optional[int] = None
    stock: Optional[int] = Field(default=None, ge=0)
    is_featured: Optional[bool] = None
    is_bestseller: Optional[bool] = None
    is_new_arrival: Optional[bool] = None
    is_active: Optional[bool] = None
    plant_size_en: Optional[str] = None
    plant_size_bn: Optional[str] = None
    pot_options: Optional[List[PotOption]] = None
    light_req_en: Optional[str] = None
    light_req_bn: Optional[str] = None
    water_req_en: Optional[str] = None
    water_req_bn: Optional[str] = None
    humidity_en: Optional[str] = None
    humidity_bn: Optional[str] = None
    pet_friendly: Optional[bool] = None
    images: Optional[List[str]] = None


class ProductOut(ProductBase):
    id: int
    rating_avg: float
    review_count: int
    category_slug: Optional[str] = None
    category_name_en: Optional[str] = None
    category_name_bn: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ProductDetailOut(ProductOut):
    reviews: List[ReviewOut] = []
    related_products: List[ProductOut] = []


class OrderItemInput(BaseModel):
    product_id: int
    pot_option_id: Optional[str] = None
    quantity: int = Field(..., ge=1, le=50)


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=160)
    phone: str = Field(..., min_length=8, max_length=40)
    address: str = Field(..., min_length=5, max_length=600)
    district: str = Field(..., min_length=2, max_length=100)
    area: str = Field(..., min_length=2, max_length=120)
    instructions: str = ""
    payment_method: str = Field(default="cod")
    items: List[OrderItemInput] = Field(..., min_length=1)

    @field_validator("payment_method")
    @classmethod
    def validate_payment_method(cls, value: str) -> str:
        # Only Cash on Delivery is operationally integrated without a live merchant gateway
        if value != "cod":
            raise ValueError("Only Cash on Delivery (cod) is currently active.")
        return value


class OrderItemOut(BaseModel):
    id: int
    product_id: Optional[int]
    product_name_en: str
    product_name_bn: str
    pot_option: str
    unit_price_bdt: int
    quantity: int
    line_total_bdt: int

    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    order_code: str
    customer_name: str
    phone: str
    address: str
    district: str
    area: str
    instructions: str
    payment_method: str
    payment_status: str
    status: str
    subtotal_bdt: int
    delivery_bdt: int
    total_bdt: int
    created_at: datetime
    items: List[OrderItemOut] = []

    model_config = {"from_attributes": True}


class OrderStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(pending|confirmed|packed|shipped|delivered|cancelled)$")
    payment_status: Optional[str] = Field(default=None, pattern="^(unpaid|paid|refunded)$")


class NewsletterCreate(BaseModel):
    email: str = Field(..., min_length=5, max_length=200)
    language: str = "en"


class AdminLoginRequest(BaseModel):
    email: str
    password: str


class AdminTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin_email: str
    admin_name: str


class CustomerSummary(BaseModel):
    customer_name: str
    phone: str
    district: str
    area: str
    order_count: int
    total_spent_bdt: int
    last_order_at: datetime
