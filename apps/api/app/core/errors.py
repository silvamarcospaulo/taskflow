from fastapi import HTTPException, status
from app.core.constants import ACCESS_DENIED_MESSAGE, RESOURCE_NOT_FOUND_MESSAGE

def forbidden(message: str = ACCESS_DENIED_MESSAGE) -> HTTPException:
    return HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=message)

def not_found(message: str = RESOURCE_NOT_FOUND_MESSAGE) -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=message)

def conflict(message: str) -> HTTPException:
    return HTTPException(status_code=status.HTTP_409_CONFLICT, detail=message)
