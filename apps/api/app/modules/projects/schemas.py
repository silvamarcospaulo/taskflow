from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from app.modules.users.schemas import UserPublic

class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=4000)
    due_date: date

class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=4000)
    due_date: date | None = None

class ProjectPublic(BaseModel):
    id: int
    name: str
    description: str | None
    due_date: date
    created_by_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class MemberAdd(BaseModel):
    email: EmailStr

class MemberPublic(UserPublic):
    pass
