from typing import Optional
from pydantic import Field
from .base_model import BaseModelMixin, PyObjectId


class ClientModel(BaseModelMixin):
    name: str = Field(...)

    class Config:
        schema_extra = {
            "example": {
                "name": "Example Client"
            }
        }
