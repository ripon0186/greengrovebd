from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Category, Product, Review
from ..schemas import CategoryOut, ProductDetailOut, ProductOut, ReviewCreate, ReviewOut

router = APIRouter(tags=["Catalog"])


def serialize_product(prod: Product) -> ProductOut:
    return ProductOut(
        id=prod.id,
        slug=prod.slug,
        category_id=prod.category_id,
        name_en=prod.name_en,
        name_bn=prod.name_bn,
        botanical_name=prod.botanical_name,
        short_desc_en=prod.short_desc_en,
        short_desc_bn=prod.short_desc_bn,
        description_en=prod.description_en,
        description_bn=prod.description_bn,
        price_bdt=prod.price_bdt,
        compare_at_bdt=prod.compare_at_bdt,
        stock=prod.stock,
        is_featured=prod.is_featured,
        is_bestseller=prod.is_bestseller,
        is_new_arrival=prod.is_new_arrival,
        is_active=prod.is_active,
        plant_size_en=prod.plant_size_en,
        plant_size_bn=prod.plant_size_bn,
        pot_options=prod.pot_options or [],
        light_req_en=prod.light_req_en,
        light_req_bn=prod.light_req_bn,
        water_req_en=prod.water_req_en,
        water_req_bn=prod.water_req_bn,
        humidity_en=prod.humidity_en,
        humidity_bn=prod.humidity_bn,
        pet_friendly=prod.pet_friendly,
        images=prod.images or [],
        rating_avg=prod.rating_avg,
        review_count=prod.review_count,
        category_slug=prod.category.slug if prod.category else None,
        category_name_en=prod.category.name_en if prod.category else None,
        category_name_bn=prod.category.name_bn if prod.category else None,
        created_at=prod.created_at,
    )


@router.get("/categories", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    cats = db.query(Category).order_by(Category.sort_order.asc(), Category.id.asc()).all()
    results: List[CategoryOut] = []
    for cat in cats:
        count = (
            db.query(Product)
            .filter(Product.category_id == cat.id, Product.is_active.is_(True))
            .count()
        )
        results.append(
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
    return results


@router.get("/products", response_model=List[ProductOut])
def list_products(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    featured: Optional[bool] = Query(default=None),
    bestseller: Optional[bool] = Query(default=None),
    new_arrival: Optional[bool] = Query(default=None),
    in_stock: Optional[bool] = Query(default=None),
    sort: Optional[str] = Query(default="featured"),
    db: Session = Depends(get_db),
):
    query = db.query(Product).options(joinedload(Product.category)).filter(Product.is_active.is_(True))

    if category:
        query = query.join(Category).filter(Category.slug == category)
    if featured is not None:
        query = query.filter(Product.is_featured.is_(featured))
    if bestseller is not None:
        query = query.filter(Product.is_bestseller.is_(bestseller))
    if new_arrival is not None:
        query = query.filter(Product.is_new_arrival.is_(new_arrival))
    if in_stock:
        query = query.filter(Product.stock > 0)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name_en.ilike(term),
                Product.name_bn.ilike(term),
                Product.botanical_name.ilike(term),
                Product.short_desc_en.ilike(term),
                Product.short_desc_bn.ilike(term),
            )
        )

    if sort == "price_asc":
        query = query.order_by(Product.price_bdt.asc())
    elif sort == "price_desc":
        query = query.order_by(Product.price_bdt.desc())
    elif sort == "newest":
        query = query.order_by(Product.created_at.desc())
    else:
        query = query.order_by(Product.is_featured.desc(), Product.is_bestseller.desc(), Product.id.asc())

    products = query.all()
    return [serialize_product(p) for p in products]


@router.get("/products/{slug}", response_model=ProductDetailOut)
def get_product_detail(slug: str, db: Session = Depends(get_db)):
    prod = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.reviews))
        .filter(Product.slug == slug, Product.is_active.is_(True))
        .first()
    )
    if not prod:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    related = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.is_active.is_(True), Product.id != prod.id)
        .order_by((Product.category_id == prod.category_id).desc(), Product.is_bestseller.desc())
        .limit(4)
        .all()
    )

    base = serialize_product(prod).model_dump()
    return ProductDetailOut(
        **base,
        reviews=[ReviewOut.model_validate(r) for r in sorted(prod.reviews, key=lambda x: x.created_at, reverse=True)],
        related_products=[serialize_product(r) for r in related],
    )


@router.post("/products/{slug}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def submit_review(slug: str, payload: ReviewCreate, db: Session = Depends(get_db)):
    prod = db.query(Product).filter(Product.slug == slug, Product.is_active.is_(True)).first()
    if not prod:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    rev = Review(
        product_id=prod.id,
        customer_name=payload.customer_name.strip(),
        location=payload.location.strip() or "Dhaka",
        rating=payload.rating,
        comment_en=payload.comment_en.strip(),
        comment_bn=payload.comment_bn.strip(),
    )
    db.add(rev)
    db.flush()

    all_reviews = db.query(Review).filter(Review.product_id == prod.id).all()
    prod.review_count = len(all_reviews)
    prod.rating_avg = round(sum(r.rating for r in all_reviews) / len(all_reviews), 2)
    db.commit()
    db.refresh(rev)
    return rev


@router.get("/reviews/featured", response_model=List[ReviewOut])
def list_featured_reviews(db: Session = Depends(get_db)):
    return (
        db.query(Review)
        .filter(Review.is_featured.is_(True))
        .order_by(Review.created_at.desc())
        .limit(6)
        .all()
    )
