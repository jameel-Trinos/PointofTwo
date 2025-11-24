from fastapi import APIRouter

from routers.audits_router import audits_router
from routers.auth_router import auth_router
from routers.documents_router import documents_router
from routers.projects_router import projects_router
from routers.users_router import users_router

base_router = APIRouter()


@base_router.get("/", tags=["health"])
async def health_check():
    """
    Health check endpoint to verify if the API is running.
    """
    return {"status": "ok", "message": "API is running"}


# Mount all domain-specific routers here
base_router.include_router(auth_router, prefix="/auth", tags=["auth"])
base_router.include_router(documents_router, prefix="/documents", tags=["documents"])
base_router.include_router(projects_router, prefix="/projects", tags=["projects"])
base_router.include_router(users_router, prefix="/users", tags=["users"])
base_router.include_router(audits_router, prefix="/audits", tags=["audits"])


def get_base_router():
    return base_router
