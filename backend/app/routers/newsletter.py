from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import NewsletterSubscriber
from ..schemas import NewsletterCreate

router = APIRouter(tags=["Newsletter"])


@router.post("/newsletter", status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(payload: NewsletterCreate, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid email address")

    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == email).first()
    if existing:
        existing.language = payload.language
        db.commit()
        return {"status": "subscribed", "email": email, "already_subscribed": True}

    sub = NewsletterSubscriber(email=email, language=payload.language)
    db.add(sub)
    db.commit()
    return {"status": "subscribed", "email": email, "already_subscribed": False}
