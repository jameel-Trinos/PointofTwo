from typing import Optional, List
from datetime import datetime
from pydantic import Field
from .base_model import BaseModelMixin, PyObjectId
from .document_model import DocumentModel
from .review_decisions_model import ReviewDecisionsModel


class FindingsModel(BaseModelMixin):
    document_id: DocumentModel = Field(...)
    document_version_id: PyObjectId = Field(...) # Assuming this references a DocumentVersionModel
    type: str = Field(...)
    description: Optional[str] = Field(default=None)
    recommendation: Optional[str] = Field(default=None)
    detected_text: Optional[str] = Field(default=None)
    location: Optional[str] = Field(default=None)
    status: Optional[str] = Field(default=None)
    latest_decision_id: Optional[ReviewDecisionsModel] = Field(default=None)

    class Config:
        schema_extra = {
            "example": {
                "document_id": "60c72b2f9b1e8b001c8e4d5c",
                "document_version_id": "60c72b2f9b1e8b001c8e4d5d",
                "type": "Compliance Issue",
                "description": "Missing disclosure",
                "recommendation": "Add disclosure",
                "detected_text": "Some text",
                "location": "Page 5",
                "status": "Open",
                "latest_decision_id": "60c72b2f9b1e8b001c8e4d61"
            }
        }
