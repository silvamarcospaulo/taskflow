from __future__ import annotations
from datetime import datetime, timezone
from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.core.constants import ASSIGNEE_NOT_MEMBER_MESSAGE
from app.core.errors import conflict, not_found
from app.modules.projects.repository import ProjectRepository
from app.modules.projects.service import ProjectService
from app.modules.tasks.models import Task
from app.modules.tasks.repository import TaskRepository
from app.modules.tasks.schemas import TaskCreate, TaskUpdate
from app.core.enums import TaskStatus

class TaskService:
    def __init__(self, db: Session):
        self.tasks = TaskRepository(db)
        self.projects = ProjectRepository(db)
        self.project_service = ProjectService(db)

    def list(self, project_id: int, user_id: int) -> list[Task]:
        self.project_service.get_accessible(project_id, user_id)
        return self.tasks.list_by_project(project_id)

    def get_accessible(self, task_id: int, user_id: int) -> Task:
        task = self.tasks.get(task_id)
        if task is None:
            raise not_found()
        self.project_service.get_accessible(task.project_id, user_id)
        return task

    def verify_assignee(self, project_id: int, assigned_to_id: int | None) -> None:
        if assigned_to_id is not None and self.projects.get_member(project_id, assigned_to_id) is None:
            raise conflict(ASSIGNEE_NOT_MEMBER_MESSAGE)

    def create(self, project_id: int, user_id: int, payload: TaskCreate) -> Task:
        self.project_service.get_accessible(project_id, user_id)
        self.verify_assignee(project_id, payload.assigned_to_id)
        return self.tasks.create(Task(project_id=project_id, assigned_to_id=payload.assigned_to_id, title=payload.title.strip(), description=payload.description, due_date=payload.due_date, status=TaskStatus.TODO))

    def update(self, task_id: int, user_id: int, payload: TaskUpdate) -> Task:
        task = self.get_accessible(task_id, user_id)
        changed = payload.model_dump(exclude_unset=True)
        if "assigned_to_id" in changed:
            self.verify_assignee(task.project_id, changed["assigned_to_id"])
        for name, value in changed.items():
            if name in {"title", "due_date"} and value is None:
                raise HTTPException(status_code=422, detail=f"{name} não pode ser nulo")
            setattr(task, name, value.strip() if name == "title" else value)
        task.updated_at = datetime.now(timezone.utc)
        return self.tasks.save(task)

    def change_status(self, task_id: int, user_id: int, status: TaskStatus) -> Task:
        task = self.get_accessible(task_id, user_id)
        task.status = status
        task.updated_at = datetime.now(timezone.utc)
        return self.tasks.save(task)
