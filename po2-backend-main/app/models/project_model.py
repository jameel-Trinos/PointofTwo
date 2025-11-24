from pydantic import Field

from .base_model import BaseModelMixin, PyObjectId


class ProjectModel(BaseModelMixin):
    client_id: PyObjectId = Field(...)
    owner_id: PyObjectId = Field(...)
    name: str = Field(...)

    class Config:
        schema_extra = {
            "example": {
                "client_id": "60c72b2f9b1e8b001c8e4d5a",
                "owner_id": "60c72b2f9b1e8b001c8e4d5b",
                "name": "Example Project",
            }
        }
