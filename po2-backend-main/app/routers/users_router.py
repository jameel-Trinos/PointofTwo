from fastapi import APIRouter, Depends, HTTPException

from auth.clerk import UserContext, get_current_user
from schemas.user_schema import UserCreate
from services.users_services import (
    create_user_service,
    get_current_user_service,
    get_owner_dashboard_stats_service,
    get_reviewer_dashboard_stats_service,
    get_reviewers_service,
    get_user_by_id,
)

users_router = APIRouter()


@users_router.get("/me")
def get_current_user(
    current_user: UserContext = Depends(get_current_user),
):
    """
    Return the current application user resolved from the Clerk token.
    """
    user = get_current_user_service(current_user.email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user


# Remove this route. Its just for testing
@users_router.post("/create")
def create_user(data: UserCreate):
    # Prepare the user data to be stored in the database
    email = data.email
    client_id = data.client_id
    name = data.name
    phone = data.phone
    gender = data.gender
    image = data.image
    roles = data.roles

    # Call the service to create the user in the database
    new_user = create_user_service(
        email=email,
        client_id=client_id,
        name=name,
        phone=phone,
        gender=gender,
        image=image,
        roles=roles,
    )

    return new_user


@users_router.get("/stats/{role}")
def get_dashboard_stats(
    role: str,
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    user_id = current_user.id
    if not client_id or not user_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client or user id"
        )

    if role == "owner":
        stats = get_owner_dashboard_stats_service(client_id=client_id, user_id=user_id)
        return stats
    else:
        stats = get_reviewer_dashboard_stats_service(
            client_id=client_id,
            user_id=user_id,
        )
        return stats


@users_router.get("/reviewers")
def get_reviewers(
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    if not client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client id"
        )

    reviewers = get_reviewers_service(client_id=client_id)

    return reviewers


@users_router.get("/client-id")
def get_client_id(email: str):
    # Fetch the user by email from the database
    user = get_current_user_service(email)

    return user


@users_router.get("/{user_id}")
def get_user_id_endpoint(
    user_id: str,
    _: UserContext = Depends(get_current_user),
):
    user = get_user_by_id(user_id_str=user_id)

    return user
