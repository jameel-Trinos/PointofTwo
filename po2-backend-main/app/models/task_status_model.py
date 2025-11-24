from typing import Optional, Any
from datetime import datetime
from pydantic import Field
from .base_model import BaseModelMixin, PyObjectId
from .document_model import DocumentModel


class TaskStatusModel(BaseModelMixin):
    task_id: PyObjectId = Field(...) # Assuming this references a Task model
    document_id: DocumentModel = Field(...)
    task_type: str = Field(...)
    status: str = Field(...)
    error_message: Optional[str] = Field(default=None)
    results_ref: Optional[PyObjectId] = Field(default=None) # Assuming this references a results entity

    class Config:
        schema_extra = {
            "example": {
                "task_id": "60c72b2f9b1e8b001c8e4d63",
                "document_id": "60c72b2f9b1e8b001c8e4d5c",
                "task_type": "comparison",
                "status": "completed",
                "error_message": None,
                "results_ref": "60c72b2f9b1e8b001c8e4d64"
            }
        }
