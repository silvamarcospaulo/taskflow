from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field
from app.core.enums import TaskStatus

class TaskCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=4000)
    due_date: date
    assigned_to_id: int | None = None

class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=4000)
    due_date: date | None = None
    assigned_to_id: int | None = None

class TaskStatusUpdate(BaseModel):
    status: TaskStatus

class TaskPublic(BaseModel):
    id: int
    project_id: int
    assigned_to_id: int | None
    title: str
    description: str | None
    due_date: date
    status: TaskStatus
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
