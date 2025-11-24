import json
from datetime import date, datetime
from typing import Any, List, Optional

from bson import ObjectId  # Import ObjectId
from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)
from pymongo.database import Database

from auth.clerk import UserContext, get_current_user
from config.logger import get_logger
from infrastructure.db.connection import get_db_connection
from models.schemas import DocumentComparisonRequest, ReviewItemUpdate
from schemas.project_schema import SortOption
from services.compliance import (  # Import the new summary function; Import the new comparison function
    run_document_comparison,
    run_tell_me_why_summary,
)
from services.db import get_review_record  # Import get_review_record
from services.db import (
    create_review_record,
)  # Assuming 'reviews' is the collection for review records
from services.documents_services import (  # New import; Import get_document_version_service
    create_document_service,
    create_document_version_service,
    get_document_comparison_result_service,
    get_document_version_service,
)
from services.projects_services import (
    create_project_service,
    delete_project_service,
    get_all_projects_name_service,
    get_all_projects_service,
    get_project_documents_service,
)
from services.storage import upload_file as upload_file_to_gcp
from services.users_services import get_current_user_service
from tasks import background_run_full_pipeline

projects_router = APIRouter()

logger = get_logger(__name__)

@projects_router.post("/")
async def create_project_root(
    background_tasks: BackgroundTasks,
    is_new_project: bool = Form(...),
    is_draft: bool = Form(...),
    project_id: str = Form(None),
    project_name: str = Form(None),
    tags: str = Form(None),
    document_name: str = Form(...),
    document_type: str = Form(...),
    first_use_date: str = Form(None),
    as_of_date: str = Form(None),
    target_audience: str = Form(None),
    content_update_freq: str = Form(None),
    product_mention: Optional[str] = Form(None),
    file: UploadFile = File(...),
    current_user: UserContext = Depends(get_current_user),
):
    email = current_user.email
    client_id = current_user.client_id
    if not email or not client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing email or client id"
        )

    # Convert string fields to appropriate types
    # tags_list = tags.split(",") if tags else None
    if product_mention:
        try:
            processed_product_mention = json.loads(product_mention)
        except ValueError:
            processed_product_mention = [product_mention]
    else:
        processed_product_mention = []

    first_use_date_dt = (
        datetime.fromisoformat(first_use_date) if first_use_date else None
    )
    as_of_date_dt = datetime.fromisoformat(as_of_date) if as_of_date else None

    # Get current user
    user = get_current_user_service(email)
    if not user or "_id" not in user:
        raise HTTPException(status_code=404, detail="User not found")

    owner_id = str(user["_id"])

    # Upload document file to GCP
    gcp_path = upload_file_to_gcp(
        client_id=client_id,
        user_id=owner_id,
        file=file,
        filename=file.filename,
        project_name=project_name,
    )

    # Calculate file size in bytes
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)

    if is_new_project:
        # Create a new project
        project = create_project_service(
            client_id=client_id,
            name=project_name,
            owner_id=owner_id,
        )

        # Create a new document
        document = create_document_service(
            client_id=client_id,
            owner_id_str=owner_id,
            project_id_str=project["_id"],
            name=document_name,
            doc_type=document_type,
            first_use_date=first_use_date_dt,
            as_of_date=as_of_date_dt,
            target_audience=target_audience,
            content_update_freq=content_update_freq,
            product_mention=processed_product_mention,
            status="pending",
        )

        # Create a document version
        version = create_document_version_service(
            document_id_str=document["_id"],
            project_id_str=project["_id"],
            client_id=client_id,
            owner_id_str=owner_id,
            filename=document_name,
            gcp_path=gcp_path,
            uploaded_by_id_str=owner_id,
            file_size=file_size,
            status="in_ai_compliance_review" if not is_draft else "draft",
        )
    else:
        # If not a new project, project_id must be provided and valid
        if not project_id:
            raise HTTPException(
                status_code=400, detail="Project ID is required for existing projects."
            )
        if not ObjectId.is_valid(project_id):
            raise HTTPException(status_code=400, detail="Invalid Project ID format.")

        # Create a new document
        document = create_document_service(
            client_id=client_id,
            owner_id_str=owner_id,
            project_id_str=project_id,
            name=document_name,
            doc_type=document_type,
            first_use_date=first_use_date_dt,
            as_of_date=as_of_date_dt,
            target_audience=target_audience,
            content_update_freq=content_update_freq,
            product_mention=processed_product_mention,
            status="pending",
        )

        # Create a document version
        version = create_document_version_service(
            document_id_str=document["_id"],
            project_id_str=project_id,
            client_id=client_id,
            owner_id_str=owner_id,
            filename=document_name,
            gcp_path=gcp_path,
            uploaded_by_id_str=owner_id,
            file_size=file_size,
            status="in_ai_compliance_review" if not is_draft else "draft",
        )

    # Add version_id to the document
    document["version_id"] = str(version["_id"])

    # Generate AI Report
    initial_data = {
        "status": "processing" if not is_draft else "pending",
        "upload_time": datetime.now(),
    }

    await create_review_record(
        version_id=document["version_id"], initial_data=initial_data
    )

    if not is_draft:
        if file.content_type != "application/pdf":
            raise HTTPException(400, "Only PDF uploads allowed")

        local_path = f"/tmp/{document['version_id']}.pdf"
        with open(local_path, "wb") as f:
            f.write(file.file.read())

        background_tasks.add_task(
            background_run_full_pipeline,
            version_id=document["version_id"],
            local_pdf=local_path,
            user_email=email,
        )

    return document


@projects_router.get("/")
def get_all_projects(
    current_user: UserContext = Depends(get_current_user),
    assigned_to_me: bool | None = None,
    unassigned: bool | None = None,
    sort_by: SortOption | None = None,
    document_type: str | None = None,
    created_on: str | None = None,
    target_audience: str | None = None,
    product_mention: str | None = None,
    is_released: bool | None = None,
):
    client_id = current_user.client_id
    user_id = current_user.id
    if not client_id or not user_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client or user id"
        )

    # Convert target_audience to list from string
    if target_audience:
        target_audience_list = [
            item.strip() for item in target_audience.split(",") if item.strip()
        ]
    else:
        target_audience_list = []

    # Convert product_mention to list from string
    if product_mention:
        product_mention_list = [
            item.strip() for item in product_mention.split(",") if item.strip()
        ]
    else:
        product_mention_list = []

    return get_all_projects_service(
        client_id=client_id,
        user_id=user_id,
        assigned_to_me=assigned_to_me,
        unassigned=unassigned,
        sort_by=sort_by,
        document_type=document_type,
        created_on=created_on,
        target_audience=target_audience_list,
        product_mention=product_mention_list,
        is_released=is_released,
    )


@projects_router.get("/names")
def get_all_projects_name(
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    user_id = current_user.id
    if not client_id or not user_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client or user id"
        )
    return get_all_projects_name_service(client_id=client_id, user_id=user_id)


@projects_router.delete("/{project_id}")
def delete_project(project_id: str):
    delete_project_service(project_id_str=project_id)
    return {"message": "Project deleted successfully"}


@projects_router.get("/{project_id}/documents")
def get_project_documents(
    project_id: str,
    sort_by: SortOption | None = None,
    document_status: str | None = None,
    document_type: str | None = None,
    first_use_date: str | None = None,
    as_of_date: str | None = None,
    content_update_freq: str | None = None,
    assigned_to: str | None = None,
    target_audience: str | None = None,
    product_mention: str | None = None,
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    if not client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client id"
        )

    # Convert first_use_date to datetime from string
    first_use_date_dt = None
    if first_use_date:
        try:
            first_use_date_dt = datetime.fromisoformat(first_use_date)
        except ValueError:
            first_use_date_dt = None

    # Convert as_of_date to datetime from string
    as_of_date_dt = None
    if as_of_date:
        try:
            as_of_date_dt = datetime.fromisoformat(as_of_date)
        except ValueError:
            as_of_date_dt = None

    # Convert document_status to list from string
    if document_status:
        document_status_list = [
            item.strip() for item in document_status.split(",") if item.strip()
        ]
    else:
        document_status_list = []

    # Convert content_update_freq to list from string
    if content_update_freq:
        content_update_freq_list = [
            item.strip() for item in content_update_freq.split(",") if item.strip()
        ]
    else:
        content_update_freq_list = []

    # Convert assigned_to to list from string
    if assigned_to:
        assigned_to_list = [
            item.strip() for item in assigned_to.split(",") if item.strip()
        ]
    else:
        assigned_to_list = []

    # Convert target_audience to list from string
    if target_audience:
        target_audience_list = [
            item.strip() for item in target_audience.split(",") if item.strip()
        ]
    else:
        target_audience_list = []

    # Convert product_mention to list from string
    if product_mention:
        product_mention_list = [
            item.strip() for item in product_mention.split(",") if item.strip()
        ]
    else:
        product_mention_list = []

    return get_project_documents_service(
        project_id_str=project_id,
        sort_by=sort_by,
        document_status=document_status_list,
        document_type=document_type,
        first_use_date=first_use_date_dt,
        as_of_date=as_of_date_dt,
        content_update_freq=content_update_freq_list,
        assigned_to=assigned_to_list,
        target_audience=target_audience_list,
        product_mention=product_mention_list,
    )


@projects_router.post("/{version_id}/review-items")
async def update_review_items(
    version_id: str,
    updates: List[ReviewItemUpdate],
    current_user: UserContext = Depends(get_current_user),
):
    db = get_db_connection()
    reviews = db["ai-compliance-pre-check"]

    client_id = current_user.client_id
    if not client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client id"
        )

    # Fetch the review record
    review_record = reviews.find_one({"version_id": version_id})
    if not review_record:
        raise HTTPException(
            status_code=404, detail="Review record not found for this version_id"
        )

    synthesis_review = review_record.get("synthesis_review", {})
    sections = synthesis_review.get("sections", [])
    typo_analysis_data = review_record.get("typo_analysis", {})  # Get the dictionary
    typo_details = typo_analysis_data.get(
        "missing_percent_details", []
    )  # Get the list of details

    # Handle disclosure_analysis which might be a dict with 'details' or just a list
    disclosure_analysis_data = review_record.get("disclosure_analysis")
    disclosure_details = []
    if isinstance(disclosure_analysis_data, dict):
        disclosure_details = disclosure_analysis_data.get("details", [])
    elif isinstance(disclosure_analysis_data, list):
        disclosure_details = (
            disclosure_analysis_data  # Use the list directly if it's already a list
        )
    # If disclosure_analysis_data is None or other type, disclosure_details remains []

    updated_sections = {str(s["id"]): s for s in sections}
    updated_typo_analysis = {
        str(t["id"]): t for t in typo_details
    }  # Iterate over the list of details
    updated_disclosure_analysis = {
        str(d["id"]): d for d in disclosure_details
    }  # Iterate over the list of disclosure details

    for update_item in updates:
        item_id_str = str(update_item.id)

        # Check if the item is in sections
        if item_id_str in updated_sections:
            if update_item.isAccepted is not None:
                updated_sections[item_id_str]["isAccepted"] = update_item.isAccepted
                if update_item.isAccepted:
                    updated_sections[item_id_str]["isRejected"] = False
            if update_item.isRejected is not None:
                updated_sections[item_id_str]["isRejected"] = update_item.isRejected
                if update_item.isRejected:
                    updated_sections[item_id_str]["isAccepted"] = False
            updated_sections[item_id_str][
                "rejectionReason"
            ] = update_item.rejectionReason
        # Check if the item is in typo_analysis
        elif item_id_str in updated_typo_analysis:
            if update_item.isAccepted is not None:
                updated_typo_analysis[item_id_str][
                    "isAccepted"
                ] = update_item.isAccepted
                if update_item.isAccepted:
                    updated_typo_analysis[item_id_str]["isRejected"] = False
            if update_item.isRejected is not None:
                updated_typo_analysis[item_id_str][
                    "isRejected"
                ] = update_item.isRejected
                if update_item.isRejected:
                    updated_typo_analysis[item_id_str]["isAccepted"] = False
            updated_typo_analysis[item_id_str][
                "rejectionReason"
            ] = update_item.rejectionReason
        # Check if the item is in disclosure_analysis
        elif item_id_str in updated_disclosure_analysis:
            if update_item.isAccepted is not None:
                updated_disclosure_analysis[item_id_str][
                    "isAccepted"
                ] = update_item.isAccepted
                if update_item.isAccepted:
                    updated_disclosure_analysis[item_id_str]["isRejected"] = False
            if update_item.isRejected is not None:
                updated_disclosure_analysis[item_id_str][
                    "isRejected"
                ] = update_item.isRejected
                if update_item.isRejected:
                    updated_disclosure_analysis[item_id_str]["isAccepted"] = False
            updated_disclosure_analysis[item_id_str][
                "rejectionReason"
            ] = update_item.rejectionReason
        else:
            pass

    # Convert back to list for saving
    synthesis_review["sections"] = list(updated_sections.values())
    # Update the typo_analysis_data with the modified details
    # Ensure typo_analysis_data is a dict before setting 'missing_percent_details'
    if not isinstance(typo_analysis_data, dict):
        typo_analysis_data = {}  # Default to empty dict if not already a dict
    typo_analysis_data["missing_percent_details"] = list(updated_typo_analysis.values())

    # Update the disclosure_analysis_data with the modified details
    # It should be a list directly, not nested under 'details'
    disclosure_analysis_data = list(updated_disclosure_analysis.values())

    # Update the review record in the database
    reviews.update_one(
        {"version_id": version_id},
        {
            "$set": {
                "synthesis_review": synthesis_review,
                "typo_analysis": typo_analysis_data,
                "disclosure_analysis": disclosure_analysis_data,
            }
        },
    )

    return {"message": "Review items updated successfully"}


@projects_router.post("/compare-documents")
async def compare_documents(
    request_body: DocumentComparisonRequest,
    db: Database = Depends(get_db_connection),
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    if not client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client id"
        )

    version_id_1 = request_body.version_id_1
    version_id_2 = request_body.version_id_2

    try:
        comparison_result = await run_document_comparison(
            version_id_1, version_id_2, db
        )
        return comparison_result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))


@projects_router.get("/compare-documents/{comparison_id}")
async def get_comparison_result(
    comparison_id: str,
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    if not client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client id"
        )

    try:
        result = get_document_comparison_result_service(comparison_id)
        return result
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An unexpected error occurred: {e}"
        )


@projects_router.post("/tell-me-why")
async def tell_me_why(
    version_id: str,
    section_id: str,
    current_user: UserContext = Depends(get_current_user),
):
    client_id = current_user.client_id
    if not client_id:
        raise HTTPException(
            status_code=401, detail="Authenticated user missing client id"
        )

    # 1. Get document version to retrieve gcp_path
    document_version = get_document_version_service(version_id)
    if not document_version:
        raise HTTPException(status_code=404, detail="Document version not found")

    gcp_path = document_version.get("gcp_path")
    if not gcp_path:
        raise HTTPException(
            status_code=404, detail="GCP path not found for document version"
        )

    # 2. Get review record to find the section
    review_record = await get_review_record(version_id, ["synthesis_review"])
    if not review_record or "synthesis_review" not in review_record:
        raise HTTPException(
            status_code=404,
            detail="Review record or synthesis review not found for this version",
        )

    synthesis_review = review_record["synthesis_review"]
    sections = synthesis_review.get("sections", [])

    # Find the specific section by section_id
    target_section = None
    for section in sections:
        # Ensure section['id'] is treated as string for comparison with section_id
        if str(section.get("id")) == section_id:
            target_section = section
            break

    if not target_section:
        raise HTTPException(
            status_code=404, detail="Compliance section not found with the given ID"
        )

    # 3. Call run_tell_me_why_summary with the section and gcp_path
    try:
        summary = await run_tell_me_why_summary(target_section, gcp_path)
        return {"summary": summary}
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An unexpected error occurred: {e}"
        )
