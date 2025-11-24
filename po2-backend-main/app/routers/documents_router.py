import os
import tempfile
from datetime import datetime
from typing import Optional
from bson import ObjectId
from configuration import settings
from docx import Document
from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)

from auth.clerk import UserContext, get_current_user
from google.cloud import storage
from google.oauth2 import service_account
from infrastructure.db.connection import get_db_connection
from infrastructure.email.sendgrid_service import (
    send_sendgrid_email,
)  # Import send_sendgrid_email
from infrastructure.email.templates import (  # Import new template; Import existing template
    get_document_approved_email_template,
    get_document_returned_to_owner_email_template,
    get_document_taken_for_review_email_template,
)
from models.schemas import (
    DownloadResponse,
    StatusResponse,
    StructuredReview,
    TriggerPipelineRequest,
)
from schemas.document_schema import (
    CommentCreateSchema,
    DocumentReviewSchema,
    ReplyCreateSchema,
)
from schemas.project_schema import SortOption
from services.audit_service import add_audit_history
from services.db import create_review_record, get_review_record
from services.documents_services import (  # Import get_document_by_id
    add_comment_reply_service,
    add_document_comment_service,
    add_reviewer_to_document_service,
    create_document_version_service,
    delete_document_service,
    get_document_by_id,
    get_document_comments_service,
    get_document_version_service,
    get_document_versions_service,
    release_document_service,
    resolve_comment_service,
)
from services.storage import download_file, generate_signed_url
from services.storage import upload_file as upload_file_to_gcp
from services.storage import upload_file as upload_file_to_gcp_original
from services.users_services import (
    get_current_user_service,
    get_current_user_service_by_id,
)
from tasks import background_run_full_pipeline

documents_router = APIRouter()

@documents_router.get("/versions/{version_id}")
async def get_document(version_id: str):
    version_doc = get_document_version_service(version_id_str=version_id)

    return version_doc


@documents_router.get("/{document_id}/versions")
async def get_document_versions(
    document_id: str,
    sort_by: SortOption | None = None,
    current_user: UserContext = Depends(get_current_user),
):
    if not current_user.client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client id"
        )

    return get_document_versions_service(
        document_id=document_id,
        sort_by=sort_by,
    )


@documents_router.post("/{document_id}/versions")
async def add_new_version(
    background_tasks: BackgroundTasks,
    document_id: str,
    document_name: str = Form(...),
    project_id: str = Form(...),
    project_name: str = Form(...),
    is_draft: bool = Form(...),
    file: UploadFile = File(...),
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    user_id = current_user.id
    email = current_user.email
    if not client_id or not user_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client or user id"
        )

    gcp_path = upload_file_to_gcp(
        client_id=client_id,
        user_id=user_id,
        file=file,
        filename=file.filename,
        project_name=project_name,
    )

    # Calculate file size in bytes
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)

    # Create a document version
    version = create_document_version_service(
        document_id_str=document_id,
        project_id_str=project_id,
        client_id=client_id,
        owner_id_str=user_id,
        filename=document_name,
        gcp_path=gcp_path,
        uploaded_by_id_str=user_id,
        file_size=file_size,
        status="in_compliance_review" if not is_draft else "draft",
    )

    initial_data = {
        "status": "processing" if not is_draft else "pending",
        "upload_time": datetime.now(),
    }

    await create_review_record(
        version_id=str(version["_id"]), initial_data=initial_data
    )

    # Generate AI Report
    if not is_draft:
        if file.content_type != "application/pdf":
            raise HTTPException(400, "Only PDF uploads allowed")

        local_path = f"/tmp/{str(version['_id'])}.pdf"
        with open(local_path, "wb") as f:
            f.write(file.file.read())

        background_tasks.add_task(
            background_run_full_pipeline,
            version_id=str(version["_id"]),
            local_pdf=local_path,
            user_email=email,
        )

    return {"message": "Document version uploaded successfully"}


@documents_router.delete("/{document_id}")
def delete_document(document_id: str):
    delete_document_service(document_id_str=document_id)
    return {"message": "Document deleted successfully"}


@documents_router.post("/documents/reprocess-version")
async def reprocess_document_version(
    request: TriggerPipelineRequest,
    background_tasks: BackgroundTasks,
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    user_id = current_user.id
    email = current_user.email
    if not client_id or not user_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client or user id"
        )

    # Fetch the existing document version
    existing_version = get_document_version_service(request.version_id)
    if not existing_version:
        raise HTTPException(
            status_code=404, detail="Original document version not found"
        )

    gcs_path = existing_version.get("gcp_path")
    if not gcs_path:
        raise HTTPException(
            status_code=400, detail="GCS path not found for the given version_id"
        )

    # Extract filename from gcs_path
    original_filename = existing_version.get("filename", "reprocessed_document.pdf")

    # Download the file to a temporary local path
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
        local_path = temp_file.name

    try:
        # The gcs_path from the database might be a full URL, extract just the blob name
        # Assuming gcs_path is like "https://storage.googleapis.com/bucket_name/blob_name"
        if gcs_path.startswith("https://storage.googleapis.com/"):
            parts = gcs_path.split("/")
            bucket_name = parts[3]
            blob_name = "/".join(parts[4:])
        else:
            # If it's just the blob name, use default bucket
            bucket_name = "po2-dev"  # Assuming default bucket name
            blob_name = gcs_path

        download_file(blob_name, local_path, bucket_name=bucket_name)
    except HTTPException as e:
        raise e  # Re-raise if download fails
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error downloading file: {str(e)}")

    # Create a new document version, reusing the gcs_path
    new_version = create_document_version_service(
        document_id_str=request.document_id,
        project_id_str=str(existing_version["project_id"]),
        client_id=client_id,  # Use client_id from token
        owner_id_str=user_id,  # Use user_id from token
        filename=original_filename,
        gcp_path=gcs_path,  # Reuse the same GCS path
        uploaded_by_id_str=user_id,
        file_size=existing_version.get("file_size"),  # Reuse file size
        status="in_ai_compliance_review",  # Set initial status to pending
    )

    initial_data = {
        "status": "processing",
        "upload_time": datetime.now(),
    }

    await create_review_record(
        version_id=str(new_version["_id"]), initial_data=initial_data
    )

    background_tasks.add_task(
        background_run_full_pipeline,
        version_id=str(new_version["_id"]),
        local_pdf=local_path,
        user_email=email,
    )

    return {
        "message": "Document re-processing initiated successfully",
        "new_version_id": str(new_version["_id"]),
    }


@documents_router.post("/{version_id}/comments")
def add_document_comment(version_id: str, data: CommentCreateSchema):
    add_document_comment_service(
        version_id=version_id,
        comment_data=data,
    )

    return {"message": "Comment added successfully"}


@documents_router.post("/comments/{comment_id}")
def add_comment_replies(comment_id: str, data: ReplyCreateSchema):
    add_comment_reply_service(
        comment_id_str=comment_id,
        reply_data=data,
    )

    return {"message": "Reply added successfully"}


@documents_router.get("/comments/{comment_id}/resolve")
def resolve_comment(comment_id: str):
    resolve_comment_service(
        comment_id_str=comment_id,
    )

    return {"message": "Comment resolved successfully"}


@documents_router.get("/{version_id}/comments")
def get_document_comments(
    version_id: str,
    sort_by: SortOption | None = None,
):
    comments = get_document_comments_service(
        version_id=version_id,
        sort_by=sort_by,
    )

    return comments


@documents_router.get("/{version_id}/status", response_model=StatusResponse)
async def get_status(version_id: str):
    rec = await get_review_record(version_id, ["status"])
    if not rec:
        raise HTTPException(404, "Not found")
    return StatusResponse(version_id=version_id, status=rec["status"])


@documents_router.get("/{version_id}/report/json", response_model=StructuredReview)
async def get_report_json(version_id: str):
    rec = await get_review_record(version_id)
    if not rec or rec.get("status") != "done":
        raise HTTPException(404, "Report not ready")
    review = rec["synthesis_review"]
    typo_analysis_data = rec.get("typo_analysis", {})
    disclosure_analysis_data = rec.get(
        "disclosure_analysis", []
    )  # Fetch disclosure_analysis

    # Ensure typo_analysis is a list of TypoDetail, handling old dictionary structure
    processed_typo_analysis = []
    if (
        isinstance(typo_analysis_data, dict)
        and "missing_percent_details" in typo_analysis_data
        and isinstance(typo_analysis_data["missing_percent_details"], list)
    ):
        processed_typo_analysis = typo_analysis_data["missing_percent_details"]
    elif isinstance(typo_analysis_data, list):
        processed_typo_analysis = typo_analysis_data

    sections = review.get("sections", [])

    # Compute total recommendations
    no_of_recommendations = (
        len(sections) + len(processed_typo_analysis) + len(disclosure_analysis_data)
    )  # Include disclosure_analysis

    # Count accepted recommendations in both sections and typo_analysis
    # Ensure items in disclosure_analysis_data are dicts before checking 'isAccepted'
    no_of_accepted_recommendations = (
        sum(1 for item in sections if item.get("isAccepted") is True)
        + sum(1 for item in processed_typo_analysis if item.get("isAccepted") is True)
        + sum(
            1
            for item in disclosure_analysis_data
            if isinstance(item, dict) and item.get("isAccepted") is True
        )
    )  # Include disclosure_analysis

    version_document = get_document_version_service(version_id_str=version_id)

    response = {
        "document_name": review.get("document_name", "Synthesized Compliance Report"),
        "version": version_document,
        "sections": sections,
        "typo_analysis": processed_typo_analysis,
        "disclosure_analysis": disclosure_analysis_data,  # Add disclosure_analysis to response
        "no_of_recommendations": no_of_recommendations,
        "no_of_accepted_recommendations": no_of_accepted_recommendations,
    }
    return response


@documents_router.post("/assign-for-review")
def assign_for_review(
    data: DocumentReviewSchema,
    current_user: UserContext = Depends(get_current_user),
):
    # Get fields from model
    document_id = data.document_id
    reviewer_id = data.reviewer_id
    comment = data.comment

    email = current_user.email
    if not email:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing email"
        )

    # Add reviewer to document's assigned_reviewers list
    add_reviewer_to_document_service(
        document_id_str=document_id,
        reviewer_id=reviewer_id,
        comment=comment,
    )

    # Get by_user details
    by_user = get_current_user_service(email)
    if not by_user or "_id" not in by_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get to_user details
    to_user = get_current_user_service_by_id(reviewer_id)
    if not to_user or "_id" not in to_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get recent version
    db = get_db_connection()
    document_versions_collection = db["document_versions"]

    document_version = document_versions_collection.find_one(
        {"document_id": document_id}, sort=[("uploaded_at", -1)]
    )
    if not document_version:
        raise HTTPException(status_code=404, detail="Document not found")

    # Add audit history
    add_audit_history(
        status="in_compliance_review",
        version_name=document_version["filename"],
        document_id=document_version["document_id"],
        role="Compliance Reviewer",
        by_user_name=by_user["name"],
        to_user_name=to_user["name"],
    )


@documents_router.get("/{document_id}/release")
def release_document(
    document_id: str,
    current_user: UserContext = Depends(get_current_user),
):
    user_id = current_user.id
    email = current_user.email
    if not user_id or not email:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing user id or email"
        )

    release_document_service(
        document_id_str=document_id,
        reviewer_id=user_id,
    )

    # Get by_user details
    by_user = get_current_user_service(email)
    if not by_user or "_id" not in by_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get recent version
    db = get_db_connection()
    document_versions_collection = db["document_versions"]

    document_version = document_versions_collection.find_one(
        {"document_id": document_id}, sort=[("uploaded_at", -1)]
    )
    if not document_version:
        raise HTTPException(status_code=404, detail="Document not found")

    # Add audit history
    add_audit_history(
        status="released",
        version_name=document_version["filename"],
        document_id=document_version["document_id"],
        role="Compliance Reviewer",
        by_user_name=by_user["name"],
    )

    # Get document details to find the owner and document name
    document_data = get_document_by_id(document_id, db)
    if not document_data:
        raise HTTPException(status_code=404, detail="Document not found")

    owner_id = str(document_data.get("owner_id"))

    # Get owner details to send notification
    owner_user = get_current_user_service_by_id(owner_id)
    if not owner_user:
        raise HTTPException(status_code=404, detail="Document owner not found")

    # Get document details to find the owner and document name
    document_data = get_document_by_id(document_id, db)
    if not document_data:
        raise HTTPException(status_code=404, detail="Document not found")

    owner_id = str(document_data.get("owner_id"))

    # Get owner details to send notification
    owner_user = get_current_user_service_by_id(owner_id)
    if not owner_user:
        raise HTTPException(status_code=404, detail="Document owner not found")

    return {"message": "Reviewer removed successfully from the document"}


@documents_router.get("/{document_id}/make-it-mine")
def make_it_mine(
    document_id: str,
    current_user: UserContext = Depends(get_current_user),
):
    user_id = current_user.id
    email = current_user.email
    if not user_id or not email:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing user id or email"
        )

    # Add reviewer to document's assigned_reviewers list
    add_reviewer_to_document_service(
        document_id_str=document_id,
        reviewer_id=user_id,
        comment="",
    )

    # Get user details (reviewer who took the document)
    reviewer_user = get_current_user_service(email)
    if not reviewer_user or "_id" not in reviewer_user:
        raise HTTPException(status_code=404, detail="Reviewer user not found")
    reviewer_name = reviewer_user.get("name", "Reviewer")

    # Get document details to find the owner and document name
    db = get_db_connection()
    document_data = get_document_by_id(document_id, db)
    if not document_data:
        raise HTTPException(status_code=404, detail="Document not found")

    document_name = document_data.get("document_name", "Unknown Document")
    owner_id = str(document_data.get("owner_id"))

    # Get owner details to send notification
    owner_user = get_current_user_service_by_id(owner_id)
    if not owner_user:
        raise HTTPException(status_code=404, detail="Document owner not found")
    owner_email = owner_user.get("email")
    owner_name = owner_user.get("name", "Owner")

    if owner_email:
        email_subject = f"Document Taken for Review: {document_name}"
        email_body = get_document_taken_for_review_email_template(
            owner_name=owner_name,
            reviewer_name=reviewer_name,
            document_name=document_name,
        )
        send_sendgrid_email(owner_email, email_subject, email_body, is_html=True)

    # Get recent version
    document_versions_collection = db["document_versions"]

    document_version = document_versions_collection.find_one(
        {"document_id": document_id}, sort=[("uploaded_at", -1)]
    )
    if not document_version:
        raise HTTPException(status_code=404, detail="Document not found")

    # Add audit history
    add_audit_history(
        status="in_compliance_review",
        version_name=document_version["filename"],
        document_id=document_version["document_id"],
        role="Compliance Reviewer",
        by_user_name=reviewer_user["name"],  # Use reviewer_user's name for audit
    )

    return {"message": "Successfully added reviewer to the document"}


@documents_router.get("/{document_id}/send-to-owner")
def send_to_owner(
    document_id: str,
    approved: bool,
    comment: str,
    current_user: UserContext = Depends(get_current_user),
):
    user_id = current_user.id
    email = current_user.email
    if not user_id or not email:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing user id or email"
        )

    # Update the status of document and document_version
    db = get_db_connection()
    documents_collection = db["documents"]
    document_versions_collection = db["document_versions"]

    # Step 1: Find the latest version by uploaded_at
    latest_version = document_versions_collection.find_one(
        {"document_id": document_id}, sort=[("uploaded_at", -1)]
    )

    # Step 2: Update its status if found
    if latest_version:
        document_versions_collection.update_one(
            {
                "_id": latest_version["_id"],
            },
            {
                "$set": {
                    "status": "approved" if approved else "not_approved",
                    "reviewer_comment": comment,
                },
            },
        )

        if approved:
            documents_collection.update_one(
                {
                    "_id": ObjectId(document_id),
                },
                {
                    "$set": {
                        "status": "approved",
                    },
                },
            )

    # Get by_user details
    by_user = get_current_user_service(email)
    if not by_user or "_id" not in by_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get recent version
    document_version = document_versions_collection.find_one(
        {"document_id": document_id}, sort=[("uploaded_at", -1)]
    )
    if not document_version:
        raise HTTPException(status_code=404, detail="Document not found")

    # Add audit history
    add_audit_history(
        status="approved" if approved else "not_approved",
        version_name=document_version["filename"],
        document_id=document_version["document_id"],
        role="Compliance Reviewer",
        by_user_name=by_user["name"],
    )

    # Get document details to find the owner and document name
    document_data = get_document_by_id(document_id, db)
    if not document_data:
        raise HTTPException(status_code=404, detail="Document not found")

    document_name = document_data.get("document_name", "Unknown Document")
    owner_id = str(document_data.get("owner_id"))

    # Get owner details to send notification
    owner_user = get_current_user_service_by_id(owner_id)
    if not owner_user:
        raise HTTPException(status_code=404, detail="Document owner not found")
    owner_email = owner_user.get("email")
    owner_name = owner_user.get("name", "Owner")

    # Get document details to find the owner and document name
    document_data = get_document_by_id(document_id, db)
    if not document_data:
        raise HTTPException(status_code=404, detail="Document not found")

    document_name = document_data.get("document_name", "Unknown Document")
    owner_id = str(document_data.get("owner_id"))

    # Get owner details to send notification
    owner_user = get_current_user_service_by_id(owner_id)
    if not owner_user:
        raise HTTPException(status_code=404, detail="Document owner not found")
    owner_email = owner_user.get("email")
    owner_name = owner_user.get("name", "Owner")

    if owner_email:
        email_subject = (
            f"Document Approved: {document_name}"
            if approved
            else f"Document Returned for Review: {document_name}"
        )
        email_body = (
            get_document_approved_email_template(
                owner_name=owner_name,
                reviewer_name=by_user["name"],  # Reviewer's name
                document_name=document_name,
            )
            if approved
            else get_document_returned_to_owner_email_template(
                owner_name=owner_name,
                reviewer_name=by_user["name"],  # Reviewer's name
                document_name=document_name,
            )
        )
        send_sendgrid_email(owner_email, email_subject, email_body, is_html=True)

    return {"message": "Reviewer returned document to Owner successfully"}


@documents_router.get("/{version_id}/report/download", response_model=DownloadResponse)
async def download_report(
    version_id: str,
    current_user: UserContext = Depends(get_current_user),
):
    user_id = current_user.id
    if not user_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing user id"
        )

    # fetch all needed pieces
    rec = await get_review_record(
        version_id,
        ["synthesis_review", "disclosure_analysis", "typo_analysis", "status"],
    )
    if not rec or rec.get("status") != "done":
        raise HTTPException(404, "Report not ready")

    version_document = get_document_version_service(version_id_str=version_id)
    if not version_document:
        raise HTTPException(404, "Document version not found")

    # Validate if the current user is the owner of the document version
    if str(version_document.get("owner_id")) != user_id:
        raise HTTPException(
            status_code=403, detail="You are not authorized to download this report."
        )

    synth = rec["synthesis_review"]
    disc = rec.get("disclosure_analysis", [])
    typo = rec.get("typo_analysis", {})

    doc = Document()

    # Title
    doc.add_heading(synth.get("Compliance Pre-Check"), level=1)

    for section in synth.get("sections", []):
        page = section.get("page_number")
        title = section.get("section_title", "Untitled Section")
        heading = f"Page {page} - {title}" if page else title
        doc.add_heading(heading, level=3)

        # Observations
        if obs := section.get("observations"):
            doc.add_paragraph("Observations:")
            doc.add_paragraph(obs)

        # Rule citations
        if cit := section.get("rule_citation"):
            doc.add_paragraph("Rule Citation(s):")
            doc.add_paragraph(cit)

        # Recommendations
        if recs := section.get("recommendations"):
            doc.add_paragraph("Recommendations:")
            doc.add_paragraph(recs)

        # Category
        if cat := section.get("category"):
            doc.add_paragraph("Category:")
            doc.add_paragraph(cat)

        doc.add_paragraph("")  # spacer

    # Additional Analysis: Typographic & Date Checks
    doc.add_heading("Additional Analysis: Typographic & Date Checks", level=2)
    missing = typo.get("missing_percent_details", [])
    dates = typo.get("dates_found", [])
    # Missing '%' Symbol Check
    doc.add_heading("Missing '%' Symbol Check", level=3)
    if missing:
        doc.add_paragraph(f"Found {len(missing)} potential missing '%' symbols:")
        for i, item in enumerate(missing, 1):
            doc.add_paragraph(
                f"Issue {i}: Potential Missing '%' on Page {item.get('page','N/A')}"
            )
            doc.add_paragraph(f"Context: \"{item.get('context','')}\"")
            doc.add_paragraph(f"Recommendation: {item.get('recommendation','')}")
            # add category & conclusion
            doc.add_paragraph("Category: Typographical Error (Missing %)")
            doc.add_paragraph(
                "Conclusion: Potential missing symbol requiring verification."
            )
            doc.add_paragraph("")  # spacer
    else:
        doc.add_paragraph(
            "No instances of potentially missing '%' symbols were identified."
        )

    # Disclosure Report
    doc.add_heading("Disclosure Report", level=2)
    if disc:
        for d in disc:
            doc.add_paragraph(f"• Expected: {d.get('expected_disclosure','N/A')}")
            doc.add_paragraph(f"  Matched Text: {d.get('matched_text','')}")
            doc.add_paragraph(f"  Pages: {d.get('pages','')}")
            doc.add_paragraph(f"  Status: {d.get('status','')}")
            doc.add_paragraph("")  # spacer
    else:
        doc.add_paragraph("No disclosures were processed.")

    # # Overall Conclusion
    # doc.add_heading("Overall Conclusion", level=2)
    # doc.add_paragraph("--- Summary of Analyses ---")
    # total_sections = len(synth.get("sections", []))
    # doc.add_paragraph(
    #     f"This report synthesizes findings from Text and Multimodal reviews of the provided PDF document. "
    #     f"After comparing and deduplicating entries, {total_sections} unique non‑compliant sections were identified. "
    #     "Both original reviews were processed successfully."
    # )
    # missing_count = len(missing)
    # date_count = len(dates) if dates is not None else 0
    # doc.add_paragraph(
    #     f"Typo/Date Analysis: Found {missing_count} potential missing '%' and {date_count} dates "
    #     f"({0} non‑standard formats)."
    # )

    # Save locally, upload, generate signed URL
    original_filename = version_document.get("filename", f"report_{version_id}")
    # Sanitize filename for path, replace spaces with underscores, ensure .docx extension
    sanitized_filename = (
        original_filename.replace(" ", "_").replace(".pdf", "") + ".docx"
    )
    output_path = f"/tmp/{sanitized_filename}"
    doc.save(output_path)

    # Initialize GCS client and bucket within the function
    SERVICE_ACCOUNT_PATH = settings.GOOGLE_APPLICATION_CREDENTIALS
    credentials = service_account.Credentials.from_service_account_file(
        SERVICE_ACCOUNT_PATH
    )
    storage_client = storage.Client(credentials=credentials)
    bucket_name = "po2-dev"  # Assuming default bucket name
    bucket_obj = storage_client.bucket(bucket_name)

    # Upload the generated docx file
    destination_blob_name = f"reports/{sanitized_filename}"
    blob = bucket_obj.blob(destination_blob_name)
    blob.upload_from_filename(output_path)
    gcs_docx = f"https://storage.googleapis.com/{bucket_name}/{destination_blob_name}"

    # Update the document_versions collection with the generated report's GCS path
    db = get_db_connection()
    document_versions_collection = db["document_versions"]
    document_versions_collection.update_one(
        {"_id": version_document["_id"]}, {"$set": {"report_gcs_path": gcs_docx}}
    )

    signed_url = generate_signed_url(bucket_obj, destination_blob_name)
    os.remove(output_path)

    if not signed_url:
        raise HTTPException(500, "Failed to generate download URL")

    return DownloadResponse(version_id=version_id, report_url=signed_url)
