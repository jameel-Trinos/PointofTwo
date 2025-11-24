from pydantic import BaseModel


class DocumentReviewSchema(BaseModel):
    document_id: str
    reviewer_id: str
    comment: str


class SelectionRegion(BaseModel):
    left: float
    top: float
    width: float
    height: float
    page_index: int
    selected_text: str


class CommentCreateSchema(BaseModel):
    commenter_id: str
    commenter_name: str
    comment: str
    page_number: int
    selection_region: SelectionRegion


class ReplyCreateSchema(BaseModel):
    replier_id: str
    replier_name: str
    reply: str
