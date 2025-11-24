from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    email: str = Field(...)
    client_id: str = Field(...)
    name: str = Field(...)
    phone: str = Field(...)
    gender: str = Field(...)
    image: str = Field(...)
    roles: List[str] = Field(default_factory=list)
    last_login_at: Optional[datetime] = Field(default=None)
