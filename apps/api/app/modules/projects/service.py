from __future__ import annotations
from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.core.constants import MEMBER_ALREADY_EXISTS_MESSAGE, MEMBER_NOT_FOUND_MESSAGE, OWNER_CANNOT_BE_REMOVED_MESSAGE, MEMBER_HAS_TASKS_MESSAGE, USER_NOT_FOUND_MESSAGE
from app.core.errors import conflict, forbidden, not_found
from app.modules.projects.models import Project
from app.modules.projects.repository import ProjectRepository
from app.modules.projects.schemas import ProjectCreate, ProjectUpdate
from app.modules.tasks.repository import TaskRepository
from app.modules.users.models import User
from app.modules.users.repository import UserRepository

class ProjectService:
    def __init__(self, db: Session):
        self.projects = ProjectRepository(db)
        self.users = UserRepository(db)
        self.tasks = TaskRepository(db)

    def list(self, user_id: int) -> list[Project]:
        return self.projects.list_for_member(user_id)

    def get_accessible(self, project_id: int, user_id: int) -> Project:
        project = self.projects.get(project_id)
        if project is None:
            raise not_found()
        if self.projects.get_member(project_id, user_id) is None:
            raise forbidden()
        return project

    def require_owner(self, project_id: int, user_id: int) -> Project:
        project = self.get_accessible(project_id, user_id)
        if project.created_by_id != user_id:
            raise forbidden()
        return project

    def create(self, payload: ProjectCreate, user_id: int) -> Project:
        return self.projects.create(Project(name=payload.name.strip(), description=payload.description, due_date=payload.due_date, created_by_id=user_id), user_id)

    def update(self, project_id: int, user_id: int, payload: ProjectUpdate) -> Project:
        project = self.require_owner(project_id, user_id)
        for name, value in payload.model_dump(exclude_unset=True).items():
            if name in {"name", "due_date"} and value is None:
                raise HTTPException(status_code=422, detail=f"{name} não pode ser nulo")
            setattr(project, name, value.strip() if name == "name" else value)
        return self.projects.save(project)

    def members(self, project_id: int, user_id: int) -> list[User]:
        self.get_accessible(project_id, user_id)
        return self.projects.list_members(project_id)

    def add_member(self, project_id: int, user_id: int, email: str) -> User:
        self.require_owner(project_id, user_id)
        user = self.users.get_by_email(email.strip().lower())
        if user is None:
            raise not_found(USER_NOT_FOUND_MESSAGE)
        if self.projects.get_member(project_id, user.id):
            raise conflict(MEMBER_ALREADY_EXISTS_MESSAGE)
        self.projects.add_member(project_id, user.id)
        return user

    def remove_member(self, project_id: int, actor_id: int, member_id: int) -> None:
        project = self.require_owner(project_id, actor_id)
        member = self.projects.get_member(project_id, member_id)
        if member is None:
            raise not_found(MEMBER_NOT_FOUND_MESSAGE)
        if project.created_by_id == member_id:
            raise conflict(OWNER_CANNOT_BE_REMOVED_MESSAGE)
        if self.tasks.has_assignments(project_id, member_id):
            raise conflict(MEMBER_HAS_TASKS_MESSAGE)
        self.projects.remove_member(member)
