from datetime import date
from sqlalchemy.orm import Session
from app.core.enums import CalendarEventType
from app.modules.calendar.schemas import CalendarEvent
from app.modules.projects.repository import ProjectRepository
from app.modules.tasks.repository import TaskRepository

class CalendarService:
    def __init__(self, db: Session):
        self.projects = ProjectRepository(db)
        self.tasks = TaskRepository(db)

    def list(self, user_id: int, start: date, end: date) -> list[CalendarEvent]:
        projects = self.projects.list_for_member(user_id)
        tasks = self.tasks.list_by_member(user_id)
        events = [CalendarEvent(id=f"project-{project.id}", title=f"Projeto: {project.name}", date=project.due_date, event_type=CalendarEventType.PROJECT_DUE, project_id=project.id) for project in projects if start <= project.due_date <= end]
        events.extend(CalendarEvent(id=f"task-{task.id}", title=task.title, date=task.due_date, event_type=CalendarEventType.TASK_DUE, project_id=task.project_id, task_id=task.id) for task in tasks if start <= task.due_date <= end)
        return sorted(events, key=lambda event: (event.date, event.title))
