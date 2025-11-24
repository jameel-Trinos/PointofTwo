from datetime import datetime, timezone
from typing import List, Optional

from pydantic import Field

from .base_model import BaseModelMixin, PyObjectId


class UserModel(BaseModelMixin):
    email: str = Field(...)
    client_id: PyObjectId = Field(...)
    name: str = Field(...)
    phone: str = Field(...)
    gender: str = Field(...)
    image: str = Field(...)
    roles: List[str] = Field(default_factory=list)
    dob: Optional[datetime] = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_login_at: Optional[datetime] = Field(default=None)

    class Config:
        schema_extra = {
            "example": {
                "email": "test@example.com",
                "client_id": "60c72b2f9b1e8b001c8e4d5a",
                "name": "Test User",
                "phone": "+911234567890",
                "gender": "male",
                "image": "http://example.com/image.jpg",
                "roles": ["user"],
                "last_login_at": "2023-10-27T10:00:00Z",
            }
        }
