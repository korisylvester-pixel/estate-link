from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "EstateLink"
    APP_ENV: str = "development"
    SECRET_KEY: str = "changeme-use-openssl-rand-hex-32-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    # Database — default works with Docker; change host to localhost when running without Docker
    DATABASE_URL: str = "postgresql+asyncpg://estatelink:estatelink@localhost:5432/estatelink"

    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"

    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""

    WHATSAPP_TOKEN: str = ""
    WHATSAPP_PHONE_ID: str = ""

    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""

    META_ACCESS_TOKEN: str = ""
    META_AD_ACCOUNT_ID: str = ""

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"   # <-- ignores unknown env vars instead of crashing


settings = Settings()
