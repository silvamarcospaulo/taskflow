from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.modules.auth.dependencies import current_user
from app.modules.tasks.schemas import TaskCreate, TaskPublic, TaskStatusUpdate, TaskUpdate
from app.modules.tasks.service import TaskService
from app.modules.users.models import User

router = APIRouter(tags=["Tarefas"])

@router.get("/projects/{project_id}/tasks", response_model=list[TaskPublic])
def list_tasks(project_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return TaskService(db).list(project_id, user.id)

@router.post("/projects/{project_id}/tasks", response_model=TaskPublic, status_code=201)
def create_task(project_id: int, payload: TaskCreate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return TaskService(db).create(project_id, user.id, payload)

@router.patch("/tasks/{task_id}", response_model=TaskPublic)
def update_task(task_id: int, payload: TaskUpdate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return TaskService(db).update(task_id, user.id, payload)

@router.patch("/tasks/{task_id}/status", response_model=TaskPublic)
def change_status(task_id: int, payload: TaskStatusUpdate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return TaskService(db).change_status(task_id, user.id, payload.status)
