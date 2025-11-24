from fastapi import APIRouter

auth_router = APIRouter()


# NOTE:
# All legacy PyChain OTP and custom JWT authentication endpoints
# have been removed in favor of Clerk-based authentication handled
# via dependencies in other routers.
