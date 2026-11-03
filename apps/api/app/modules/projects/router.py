from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.modules.auth.dependencies import current_user
from app.modules.projects.schemas import MemberAdd, MemberPublic, ProjectCreate, ProjectPublic, ProjectUpdate
from app.modules.projects.service import ProjectService
from app.modules.users.models import User

router = APIRouter(prefix="/projects", tags=["Projetos"])

@router.get("", response_model=list[ProjectPublic])
def list_projects(db: Session = Depends(get_db), user: User = Depends(current_user)):
    return ProjectService(db).list(user.id)

@router.post("", response_model=ProjectPublic, status_code=201)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return ProjectService(db).create(payload, user.id)

@router.get("/{project_id}", response_model=ProjectPublic)
def get_project(project_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return ProjectService(db).get_accessible(project_id, user.id)

@router.patch("/{project_id}", response_model=ProjectPublic)
def update_project(project_id: int, payload: ProjectUpdate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return ProjectService(db).update(project_id, user.id, payload)

@router.get("/{project_id}/members", response_model=list[MemberPublic])
def list_members(project_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return ProjectService(db).members(project_id, user.id)

@router.post("/{project_id}/members", response_model=MemberPublic, status_code=201)
def add_member(project_id: int, payload: MemberAdd, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return ProjectService(db).add_member(project_id, user.id, str(payload.email))

@router.delete("/{project_id}/members/{member_id}", status_code=204)
def remove_member(project_id: int, member_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    ProjectService(db).remove_member(project_id, user.id, member_id)
