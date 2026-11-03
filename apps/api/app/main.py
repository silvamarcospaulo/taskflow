from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import get_settings
from app.core.constants import ALLOWED_HEADERS, ALLOWED_METHODS, API_PREFIX
from app.modules.auth.router import router as auth_router
from app.modules.projects.router import router as project_router
from app.modules.tasks.router import router as task_router
from app.modules.calendar.router import router as calendar_router

settings = get_settings()
app = FastAPI(title="TaskFlow API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin], allow_credentials=True, allow_methods=ALLOWED_METHODS, allow_headers=ALLOWED_HEADERS)

@app.middleware("http")
async def validate_origin(request: Request, call_next):
    if request.method in {"POST", "PATCH", "PUT", "DELETE"}:
        origin = request.headers.get("origin")
        if origin and origin not in {settings.frontend_origin, str(request.base_url).rstrip("/")}:
            return JSONResponse(status_code=403, content={"detail": "Origem não permitida"})
    return await call_next(request)

app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(project_router, prefix=API_PREFIX)
app.include_router(task_router, prefix=API_PREFIX)
app.include_router(calendar_router, prefix=API_PREFIX)

@app.get("/health")
def health():
    return {"status": "ok"}
