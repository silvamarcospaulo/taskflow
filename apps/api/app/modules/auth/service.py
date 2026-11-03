from datetime import datetime, timedelta, timezone
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, InvalidHashError
import jwt
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.core.constants import INVALID_CREDENTIALS_MESSAGE, JWT_ALGORITHM, SESSION_PURPOSE
from app.modules.auth.schemas import LoginRequest
from app.modules.users.models import User
from app.modules.users.repository import UserRepository
from app.modules.users.schemas import UserRegister
from app.modules.users.service import UserService

PASSWORD_HASHER = PasswordHasher()

class AuthService:
    def __init__(self, db: Session):
        self.users = UserRepository(db)
        self.user_service = UserService(db)

    def register(self, payload: UserRegister) -> User:
        return self.user_service.create(payload, PASSWORD_HASHER.hash(payload.password))

    def login(self, payload: LoginRequest) -> tuple[User, str]:
        user = self.users.get_by_email(str(payload.email).strip().lower())
        try:
            valid = user is not None and PASSWORD_HASHER.verify(user.password_hash, payload.password)
        except (VerifyMismatchError, InvalidHashError):
            valid = False
        if not valid or user is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=INVALID_CREDENTIALS_MESSAGE)
        return user, self.create_token(user.id)

    @staticmethod
    def create_token(user_id: int) -> str:
        settings = get_settings()
        expires_at = datetime.now(timezone.utc) + timedelta(hours=settings.session_hours)
        return jwt.encode({"sub": str(user_id), "exp": expires_at, "purpose": SESSION_PURPOSE}, settings.jwt_secret, algorithm=JWT_ALGORITHM)

    @staticmethod
    def parse_token(token: str) -> int | None:
        try:
            payload = jwt.decode(token, get_settings().jwt_secret, algorithms=[JWT_ALGORITHM], options={"require": ["exp", "sub", "purpose"]})
            if payload.get("purpose") != SESSION_PURPOSE:
                return None
            return int(payload["sub"])
        except (jwt.InvalidTokenError, ValueError, TypeError):
            return None
