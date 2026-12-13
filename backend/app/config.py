import os
from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "Green Grove BD API"
    API_V1_PREFIX: str = "/api/v1"
    # SQLite default for initial development; switch to postgresql+psycopg://... for production PostgreSQL
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./green_grove.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "ggbd-luxury-botanical-dev-secret-change-in-prod-2026")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 12
    ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "admin@greengrovebd.com")
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "GreenGrove@2026")
    CORS_ORIGINS: str = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173,http://localhost:8000",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
