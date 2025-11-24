from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId
from pydantic import BaseModel, Field

from .base_model import BaseModelMixin, PyObjectId
from .user_model import UserModel


class DocumentVersions(BaseModel):
    document_id: PyObjectId = Field(...)
    project_id: PyObjectId = Field(...)
    client_id: str = Field(...)
    owner_id: PyObjectId = Field(...)
    filename: str = Field(...)
    gcp_path: str = Field(...)
    uploaded_by_id: PyObjectId = Field(...)
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    file_size: int = Field(...)
    # page_count: int = Field(...)
    status: str = Field(...)
    is_latest: bool = Field(...)

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda dt: dt.isoformat()}
        schema_extra = {
            "example": {
                "filename": "document_v1.pdf",
                "gcp_path": "gs://my-bucket/documents/document_v1.pdf",
                "uploaded_by_id": "60c72b2f9b1e8b001c8e4d5e",
                "uploaded_at": "2023-10-27T12:00:00Z",
                "file_size": 1024,
                "page_count": 10,
                "status": "uploaded",
            }
        }


class DocumentModel(BaseModelMixin):
    project_id: PyObjectId = Field(...)
    client_id: str = Field(...)
    owner_id: PyObjectId = Field(...)
    document_name: str = Field(...)
    document_type: str = Field(...)
    first_use_date: Optional[datetime] = Field(default=None)
    as_of_date: Optional[datetime] = Field(default=None)
    target_audience: Optional[str] = Field(default=None)
    content_update_freq: Optional[str] = Field(default=None)
    product_mention: Optional[List[str]] = Field(default=None)
    status: Optional[str] = Field(default=None)
    current_version_id: Optional[PyObjectId] = Field(default=None)
    assigned_reviewers: List[UserModel] = Field(default_factory=list)
    supervisor_id: Optional[UserModel] = Field(default=None)
    regulatory_filing: Optional[bool] = Field(default=None)
    sme_reviewer_id: Optional[UserModel] = Field(default=None)
    isReleased: Optional[bool] = Field(default=None)

    class Config:
        schema_extra = {
            "example": {
                "project_id": "60c72b2f9b1e8b001c8e4d5c",
                "name": "Example Document",
                "doc_type": "Report",
                "first_use_date": "2023-01-01T00:00:00Z",
                "as_of_date": "2023-10-27T00:00:00Z",
                "target_audience": "Internal",
                "content_update_freq": "Quarterly",
                "product_mention": "Product A",
                "status": "Draft",
                "current_version_id": "60c72b2f9b1e8b001c8e4d5d",
                "assigned_reviewers": ["60c72b2f9b1e8b001c8e4d5e"],
                "supervisor_id": "60c72b2f9b1e8b001c8e4d5f",
                "regulatory_filing": False,
                "sme_reviewer_id": "60c72b2f9b1e8b001c8e4d60",
                "versions": [
                    {
                        "filename": "document_v1.pdf",
                        "gcp_path": "gs://my-bucket/documents/document_v1.pdf",
                        "uploaded_by_id": "60c72b2f9b1e8b001c8e4d5e",
                        "uploaded_at": "2023-10-27T12:00:00Z",
                        "file_size": 1024,
                        "page_count": 10,
                        "status": "uploaded",
                    }
                ],
            }
        }
