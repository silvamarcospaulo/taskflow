from sqlalchemy.orm import Session
from app.core.constants import EMAIL_TAKEN_MESSAGE
from app.core.errors import conflict
from app.modules.users.models import User
from app.modules.users.repository import UserRepository
from app.modules.users.schemas import UserRegister

class UserService:
    def __init__(self, db: Session):
        self.users = UserRepository(db)

    def create(self, payload: UserRegister, password_hash: str) -> User:
        email = str(payload.email).strip().lower()
        if self.users.get_by_email(email):
            raise conflict(EMAIL_TAKEN_MESSAGE)
        return self.users.create(User(name=payload.name.strip(), email=email, password_hash=password_hash))
