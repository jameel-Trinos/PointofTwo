from typing import Optional
from datetime import datetime
from pydantic import Field
from .base_model import BaseModelMixin, PyObjectId
from .document_model import DocumentModel
from .findings_model import FindingsModel
from .user_model import UserModel


class CommentModel(BaseModelMixin):
    document_id: DocumentModel = Field(...)
    finding_id: Optional[FindingsModel] = Field(default=None)
    commented_by_id: UserModel = Field(...)
    text: str = Field(...)

    class Config:
        schema_extra = {
            "example": {
                "document_id": "60c72b2f9b1e8b001c8e4d5c",
                "finding_id": "60c72b2f9b1e8b001c8e4d61",
                "commented_by_id": "60c72b2f9b1e8b001c8e4d5e",
                "text": "This is a comment."
            }
        }
