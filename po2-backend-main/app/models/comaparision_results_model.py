from typing import Dict, Any
from datetime import datetime
from pydantic import Field
from .base_model import BaseModelMixin, PyObjectId
from typing import Optional


class ComparisonResultsModel(BaseModelMixin):
    version1_id: PyObjectId = Field(...) # References a DocumentVersionModel
    version2_id: PyObjectId = Field(...) # References a DocumentVersionModel
    gcs_link_version1: Optional[str] = None
    gcs_link_version2: Optional[str] = None
    compared_at: datetime = Field(default_factory=datetime.utcnow)
    gemini_comparison_result: Dict[str, Any] = Field(...) # To store the raw JSON response from Gemini

    class Config:
        schema_extra = {
            "example": {
                "version1_id": "60c72b2f9b1e8b001c8e4d5d",
                "version2_id": "60c72b2f9b1e8b001c8e4d62",
                "compared_at": "2023-10-27T11:00:00Z",
                "gemini_comparison_result": {
                    "comparison_summary": "Summary of differences.",
                    "differences": [
                        {"type": "change", "location": "Page 1", "description": "Text updated."}
                    ]
                }
            }
        }
