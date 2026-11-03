from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "sqlite:///./taskflow.db"
    jwt_secret: str = Field(min_length=32)
    frontend_origin: str = "http://localhost:3000"
    cookie_secure: bool = False
    session_hours: int = Field(default=8, ge=1, le=72)

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

@lru_cache

def get_settings() -> Settings:
    return Settings()
