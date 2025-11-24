from functools import lru_cache
from typing import Any, Dict, List, Optional

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from pydantic import BaseModel

from config import environment
from services.users_services import get_current_user_service


class UserContext(BaseModel):
    """Represents the authenticated application user plus raw Clerk claims."""

    id: str
    email: Optional[str]
    client_id: Optional[str]
    roles: List[str] = []
    raw_claims: Dict[str, Any]


bearer_scheme = HTTPBearer()


def _get_clerk_jwks_url() -> str:
    return environment.get(
        "CLERK_JWKS_URL",
        "https://gorgeous-reptile-1.clerk.accounts.dev/.well-known/jwks.json",
    )


def _get_clerk_issuer() -> str:
    # Clerk tokens typically use the frontend API as issuer
    return environment.get(
        "CLERK_ISSUER",
        "https://gorgeous-reptile-1.clerk.accounts.dev",
    )


def _get_clerk_audience() -> Optional[str]:
    # Optional audience validation if configured
    return environment.get("CLERK_AUDIENCE")


@lru_cache()
def _get_jwk_client() -> PyJWKClient:
    jwks_url = _get_clerk_jwks_url()
    return PyJWKClient(jwks_url)


def _decode_clerk_token(token: str) -> Dict[str, Any]:
    try:
        jwk_client = _get_jwk_client()
        signing_key = jwk_client.get_signing_key_from_jwt(token)

        issuer = _get_clerk_issuer()
        audience = _get_clerk_audience()

        # Build kwargs dynamically so audience can be optional
        decode_kwargs: Dict[str, Any] = {
            "algorithms": ["RS256"],
            "issuer": issuer,
        }
        if audience:
            decode_kwargs["audience"] = audience

        return jwt.decode(token, signing_key.key, **decode_kwargs)
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Clerk token has expired",
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Clerk token",
        )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> UserContext:
    """
    FastAPI dependency that validates a Clerk-issued JWT and returns
    the corresponding application user context.
    """

    token = credentials.credentials
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization token",
        )

    claims = _decode_clerk_token(token)

    # Clerk typically sets `sub` as the user id and `email` for primary email
    clerk_user_id: Optional[str] = claims.get("sub")
    email: Optional[str] = claims.get("email")

    if not clerk_user_id and not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Clerk token missing required user identifiers",
        )

    # Look up the corresponding application user using email
    if email:
        db_user = get_current_user_service(email)
    else:
        db_user = None

    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User not registered in application",
        )

    client_id = db_user.get("client_id")
    internal_id = str(db_user.get("_id"))
    roles = db_user.get("roles") or []
    if isinstance(roles, str):
        roles = [roles]

    return UserContext(
        id=internal_id,
        email=email,
        client_id=client_id,
        roles=roles,
        raw_claims=claims,
    )


