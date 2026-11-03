from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.core.constants import SESSION_COOKIE_NAME
from app.db.session import get_db
from app.modules.auth.dependencies import current_user
from app.modules.auth.schemas import LoginRequest
from app.modules.auth.service import AuthService
from app.modules.users.models import User
from app.modules.users.schemas import UserPublic, UserRegister

router = APIRouter(prefix="/auth", tags=["Autenticação"])

@router.post("/register", response_model=UserPublic, status_code=201)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    return AuthService(db).register(payload)

@router.post("/login", response_model=UserPublic)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user, token = AuthService(db).login(payload)
    settings = get_settings()
    response.set_cookie(key=SESSION_COOKIE_NAME, value=token, httponly=True, secure=settings.cookie_secure, samesite="lax", max_age=settings.session_hours * 60 * 60, path="/")
    return user

@router.post("/logout", status_code=204)
def logout(response: Response, user: User = Depends(current_user)):
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")

@router.get("/me", response_model=UserPublic)
def me(user: User = Depends(current_user)):
    return user
