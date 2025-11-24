from typing import Optional, List
from datetime import datetime
from pydantic import Field
from .base_model import BaseModelMixin, PyObjectId
from .findings_model import FindingsModel
from .document_model import DocumentModel
from .user_model import UserModel


class ReviewDecisionsModel(BaseModelMixin):
    finding_id: FindingsModel = Field(...)
    document_id: DocumentModel = Field(...)
    decided_by_id: UserModel = Field(...)
    decision_type: str = Field(...)
    reason: Optional[str] = Field(default=None)
    forwarded_to_id: Optional[UserModel] = Field(default=None)
    comments: List[str] = Field(default_factory=list)
    decided_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        schema_extra = {
            "example": {
                "finding_id": "60c72b2f9b1e8b001c8e4d61",
                "document_id": "60c72b2f9b1e8b001c8e4d5c",
                "decided_by_id": "60c72b2f9b1e8b001c8e4d5e",
                "decision_type": "Approved",
                "reason": "No issues found",
                "forwarded_to_id": None,
                "comments": ["Looks good"],
                "decided_at": "2023-10-27T10:30:00Z"
            }
        }
