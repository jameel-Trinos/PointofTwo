from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import Field
from .base_model import BaseModelMixin, PyObjectId
from .user_model import UserModel


class AuditLogModel(BaseModelMixin):
    user_id: UserModel = Field(...)
    action_type: str = Field(...)
    entity_type: str = Field(...)
    entity_id: PyObjectId = Field(...)
    details: Optional[Dict[str, Any]] = Field(default=None)
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        schema_extra = {
            "example": {
                "user_id": "60c72b2f9b1e8b001c8e4d5e",
                "action_type": "create",
                "entity_type": "document",
                "entity_id": "60c72b2f9b1e8b001c8e4d5c",
                "details": {"name": "New Document"},
                "timestamp": "2023-10-27T10:45:00Z"
            }
        }
