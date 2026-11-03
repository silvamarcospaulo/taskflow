from datetime import date
from pydantic import BaseModel
from app.core.enums import CalendarEventType

class CalendarEvent(BaseModel):
    id: str
    title: str
    date: date
    event_type: CalendarEventType
    project_id: int
    task_id: int | None = None
