from sqlalchemy import select
from sqlalchemy.orm import Session
from app.modules.projects.models import Project, ProjectMember
from app.modules.users.models import User

class ProjectRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, project_id: int) -> Project | None:
        return self.db.get(Project, project_id)

    def list_for_member(self, user_id: int) -> list[Project]:
        return list(self.db.scalars(select(Project).join(ProjectMember, ProjectMember.project_id == Project.id).where(ProjectMember.user_id == user_id).order_by(Project.created_at.desc(), Project.id.desc())).all())

    def get_member(self, project_id: int, user_id: int) -> ProjectMember | None:
        return self.db.get(ProjectMember, (project_id, user_id))

    def list_members(self, project_id: int) -> list[User]:
        return list(self.db.scalars(select(User).join(ProjectMember, ProjectMember.user_id == User.id).where(ProjectMember.project_id == project_id).order_by(User.name)).all())

    def create(self, project: Project, owner_id: int) -> Project:
        self.db.add(project)
        self.db.flush()
        self.db.add(ProjectMember(project_id=project.id, user_id=owner_id))
        self.db.commit()
        self.db.refresh(project)
        return project

    def save(self, project: Project) -> Project:
        self.db.commit()
        self.db.refresh(project)
        return project

    def add_member(self, project_id: int, user_id: int) -> None:
        self.db.add(ProjectMember(project_id=project_id, user_id=user_id))
        self.db.commit()

    def remove_member(self, member: ProjectMember) -> None:
        self.db.delete(member)
        self.db.commit()
