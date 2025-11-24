from typing import List, Optional

from pydantic import BaseModel


class StatusResponse(BaseModel):
    version_id: str
    status: str


class DownloadResponse(BaseModel):
    version_id: str
    report_url: str


import uuid


class SelectionRegion(BaseModel):
    left: float
    top: float
    width: float
    height: float
    page_index: int
    selected_text: str


class Section(BaseModel):
    id: uuid.UUID
    section_title: str
    page_number: str
    observations: str
    rule_citation: str
    recommendations: str
    category: str
    isAccepted: bool = False
    isRejected: bool = False
    rejectionReason: Optional[str] = None
    # selection_region: Optional[SelectionRegion] = None # New field


class TypoDetail(BaseModel):
    id: uuid.UUID
    page: str
    context: str
    recommendation: str
    isAccepted: bool = False
    isRejected: bool = False
    rejectionReason: Optional[str] = None
    # selection_region: Optional[SelectionRegion] = None # New field


class DisclosureDetail(BaseModel):
    id: uuid.UUID # Added id field
    expected_disclosure: str
    matched_text: str
    pages: str
    match_score: float
    status: str
    isAccepted: bool = False
    isRejected: bool = False
    rejectionReason: Optional[str] = None
    # selection_region: Optional[SelectionRegion] = None # New field


class StructuredReview(BaseModel):
    document_name: str
    version: dict
    sections: List[Section]
    typo_analysis: Optional[List[TypoDetail]] = None
    disclosure_analysis: Optional[List[DisclosureDetail]] = None # Added disclosure_analysis
    no_of_recommendations: int
    no_of_accepted_recommendations: int


class ReviewItemUpdate(BaseModel):
    id: uuid.UUID
    isAccepted: bool
    isRejected: bool
    rejectionReason: Optional[str] = None


class DocumentComparisonRequest(BaseModel):
    version_id_1: str
    version_id_2: str

class TriggerPipelineRequest(BaseModel):
    version_id: str
    document_id: str
