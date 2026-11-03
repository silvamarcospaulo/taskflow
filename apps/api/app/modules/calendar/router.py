from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.modules.auth.dependencies import current_user
from app.modules.calendar.schemas import CalendarEvent
from app.modules.calendar.service import CalendarService
from app.modules.users.models import User

router = APIRouter(prefix="/calendar", tags=["Calendário"])

@router.get("", response_model=list[CalendarEvent])
def list_events(start: date = Query(), end: date = Query(), db: Session = Depends(get_db), user: User = Depends(current_user)):
    if start > end:
        raise HTTPException(status_code=422, detail="A data inicial deve ser anterior à data final")
    return CalendarService(db).list(user.id, start, end)
