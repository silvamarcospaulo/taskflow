from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from app.core.constants import AUTHENTICATION_ERROR_MESSAGE, SESSION_COOKIE_NAME
from app.db.session import get_db
from app.modules.auth.service import AuthService
from app.modules.users.models import User
from app.modules.users.repository import UserRepository

def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get(SESSION_COOKIE_NAME)
    user_id = AuthService.parse_token(token) if token else None
    user = UserRepository(db).get_by_id(user_id) if user_id is not None else None
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=AUTHENTICATION_ERROR_MESSAGE)
    return user
