from sqlalchemy import exists, select
from sqlalchemy.orm import Session
from app.modules.projects.models import ProjectMember
from app.modules.tasks.models import Task

class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, task_id: int) -> Task | None:
        return self.db.get(Task, task_id)

    def list_by_project(self, project_id: int) -> list[Task]:
        return list(self.db.scalars(select(Task).where(Task.project_id == project_id).order_by(Task.due_date, Task.id)).all())

    def list_by_member(self, user_id: int) -> list[Task]:
        return list(self.db.scalars(select(Task).join(ProjectMember, ProjectMember.project_id == Task.project_id).where(ProjectMember.user_id == user_id).order_by(Task.due_date, Task.id)).all())

    def has_assignments(self, project_id: int, user_id: int) -> bool:
        return bool(self.db.scalar(select(exists().where(Task.project_id == project_id, Task.assigned_to_id == user_id))))

    def create(self, task: Task) -> Task:
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task

    def save(self, task: Task) -> Task:
        self.db.commit()
        self.db.refresh(task)
        return task
