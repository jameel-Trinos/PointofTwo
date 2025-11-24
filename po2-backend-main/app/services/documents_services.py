from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId
from fastapi import HTTPException
from pymongo.database import Database  # Import Database
from pymongo.errors import PyMongoError

from infrastructure.db.connection import get_db_connection
from infrastructure.email.sendgrid_service import send_sendgrid_email
from infrastructure.email.templates import (
    get_document_assigned_for_review_email_template,
    get_document_released_email_template,
)
from models.document_model import DocumentModel, DocumentVersions
from schemas.document_schema import CommentCreateSchema, ReplyCreateSchema
from schemas.project_schema import SortOption
from services.users_services import get_user_by_id


def create_document_service(
    client_id: str,
    owner_id_str: str,
    project_id_str: str,
    name: str,
    doc_type: str,
    status: str,
    first_use_date: Optional[datetime] = None,
    as_of_date: Optional[datetime] = None,
    target_audience: Optional[str] = None,
    content_update_freq: Optional[str] = None,
    product_mention: Optional[List[str]] = None,
):
    try:
        # Convert string project_id and owner_id to ObjectId project_id
        owner_id = ObjectId(owner_id_str)
        project_id = ObjectId(project_id_str)

        # Build the document model
        document_data = DocumentModel(
            client_id=client_id,
            owner_id=owner_id,
            project_id=project_id,
            document_name=name,
            document_type=doc_type,
            first_use_date=first_use_date,
            as_of_date=as_of_date,
            target_audience=target_audience,
            content_update_freq=content_update_freq,
            product_mention=product_mention,
            status=status,
        )

        # Convert to dict
        document_dict = document_data.model_dump(exclude_unset=True)

        # Add timestamps
        document_dict["created_at"] = datetime.now(timezone.utc)
        document_dict["updated_at"] = datetime.now(timezone.utc)

        # DB operations
        db = get_db_connection()
        documents_collection = db["documents"]

        result = documents_collection.insert_one(document_dict)

        document_dict["_id"] = str(result.inserted_id)
        return document_dict

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def delete_document_service(document_id_str: str):
    try:
        # Convert string to ObjectId
        document_id = ObjectId(document_id_str)

        db = get_db_connection()
        documents_collection = db["documents"]
        document_versions_collection = db["document_versions"]

        # Delete document_versions based on document_id_str
        document_versions_collection.delete_many(
            {"document_id": document_id_str},
        )

        # Delete documents based on document_id
        documents_collection.delete_one(
            {"_id": document_id},
        )

        return {"message": "Document and associated versions deleted successfully"}

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def create_document_version_service(
    document_id_str: str,
    project_id_str: str,
    client_id: str,
    owner_id_str: str,
    filename: str,
    gcp_path: str,
    uploaded_by_id_str: str,
    file_size: int,
    status: str,
):
    try:
        # Convert string to ObjectId
        document_id = ObjectId(document_id_str)
        project_id = ObjectId(project_id_str)
        owner_id = ObjectId(owner_id_str)
        uploaded_by_id = ObjectId(uploaded_by_id_str)

        # Build the document version model
        version_data = DocumentVersions(
            document_id=document_id,
            project_id=project_id,
            client_id=client_id,
            owner_id=owner_id,
            filename=filename,
            gcp_path=gcp_path,
            uploaded_by_id=uploaded_by_id,
            uploaded_at=datetime.now(timezone.utc),
            file_size=file_size,
            status=status,
            is_latest=True,
        )

        # Convert to dict
        version_dict = version_data.model_dump(exclude_unset=True)

        # DB operations
        db = get_db_connection()
        versions_collection = db["document_versions"]

        versions_collection.update_many(
            {"document_id": document_id_str},
            {
                "$set": {"is_latest": False},
            },
        )

        result = versions_collection.insert_one(version_dict)

        version_dict["_id"] = str(result.inserted_id)
        return version_dict

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_document_version_service(version_id_str: str):
    try:
        # Convert string to ObjectId
        version_id = ObjectId(version_id_str)

        db = get_db_connection()
        projects_collection = db["projects"]
        documents_collection = db["documents"]
        versions_collection = db["document_versions"]

        # Fetch document version
        document_version = versions_collection.find_one({"_id": version_id})
        if not document_version:
            raise HTTPException(status_code=404, detail="Document version not found")

        # Fetch project
        project = projects_collection.find_one(
            {"_id": ObjectId(document_version["project_id"])}
        )
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Fetch document
        document = documents_collection.find_one(
            {"_id": ObjectId(document_version["document_id"])}
        )
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")

        document_version["_id"] = str(document_version["_id"])
        project["_id"] = str(project["_id"])
        document["_id"] = str(document["_id"])

        document_version["project"] = project
        document_version["document"] = document
        return document_version

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_document_versions_service(
    document_id: str,
    sort_by: SortOption | None = None,
):
    try:
        db = get_db_connection()
        documents_collection = db["documents"]
        versions_collection = db["document_versions"]

        # Fetch the document details
        document = documents_collection.find_one({"_id": ObjectId(document_id)})
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")

        # Convert ObjectId fields to str
        document["_id"] = str(document["_id"])
        document["owner_id"] = str(document["owner_id"])
        document["project_id"] = str(document["project_id"])

        # Define the sort options
        sort_field = None
        sort_order = None

        if sort_by == SortOption.NEWEST_FIRST:
            sort_field = "uploaded_at"
            sort_order = -1
        elif sort_by == SortOption.OLDEST_FIRST:
            sort_field = "uploaded_at"
            sort_order = 1
        elif sort_by == SortOption.A_Z:
            sort_field = "filename"
            sort_order = 1
        elif sort_by == SortOption.Z_A:
            sort_field = "filename"
            sort_order = -1

        # If sort is defined, apply it to the query
        if sort_field:
            document_versions_cursor = versions_collection.find(
                {"document_id": document_id},
            ).sort(sort_field, sort_order)
        else:
            document_versions_cursor = versions_collection.find(
                {"document_id": document_id},
            ).sort("uploaded_at", -1)

        document_versions = []
        for version in document_versions_cursor:
            version["_id"] = str(version["_id"])
            document_versions.append(version)

        # Add versions to the document
        document["versions"] = document_versions

        return document

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def add_reviewer_to_document_service(
    document_id_str: str, reviewer_id: str, comment: str
):
    try:
        # Convert str to ObjectId
        document_id = ObjectId(document_id_str)

        db = get_db_connection()
        documents_collection = db["documents"]
        document_versions_collection = db["document_versions"]

        document = documents_collection.update_one(
            {
                "_id": document_id,
                "assigned_reviewers": {"$ne": reviewer_id},
            },
            {
                "$push": {"assigned_reviewers": reviewer_id},
                "$set": {
                    "status": "in_compliance_review",
                    "isReleased": False,
                },
            },
        )

        latest_version = document_versions_collection.find_one(
            {"document_id": document_id_str}, sort=[("uploaded_at", -1)]
        )

        document_version = document_versions_collection.update_one(
            {"_id": latest_version["_id"]},
            {
                "$set": {
                    "status": "in_compliance_review",
                    "owner_comment": comment,
                }
            },
        )

        if document.modified_count == 0 and document_version.modified_count == 0:
            raise HTTPException(
                status_code=400,
                detail="Reviewer already assigned or document not found",
            )

        # Fetch document details to get the document name
        document_data = documents_collection.find_one({"_id": document_id})
        if not document_data:
            raise HTTPException(
                status_code=404, detail="Document not found after update attempt"
            )
        document_name = document_data.get("document_name", "Unknown Document")

        # Fetch reviewer details to get their email
        reviewer_user = get_user_by_id(reviewer_id)
        if not reviewer_user:
            raise HTTPException(status_code=404, detail="Reviewer not found")

        reviewer_email = reviewer_user.get("email")
        reviewer_name = reviewer_user.get("name", "Reviewer")

        if reviewer_email:
            # Send email notification
            email_subject = f"Document Assigned for Review: {document_name}"
            email_body = get_document_assigned_for_review_email_template(
                reviewer_name=reviewer_name, document_name=document_name
            )
            send_sendgrid_email(reviewer_email, email_subject, email_body, is_html=True)

        return {
            "message": "Reviewer added successfully to the document and notification sent"
        }

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def release_document_service(document_id_str: str, reviewer_id: str):
    try:
        # Convert str to ObjectId
        document_id = ObjectId(document_id_str)

        db = get_db_connection()
        documents_collection = db["documents"]
        document_versions_collection = db["document_versions"]

        document = documents_collection.update_one(
            {
                "_id": document_id,
                "assigned_reviewers": reviewer_id,
            },
            {
                "$pull": {"assigned_reviewers": reviewer_id},
                "$set": {"status": "pending", "isReleased": True},
            },
        )

        document_version = document_versions_collection.update_one(
            {
                "document_id": document_id_str,
            },
            {
                "$set": {"status": "ai_compiance_review_completed"},
            },
        )

        if document.modified_count == 0 and document_version.modified_count == 0:
            raise HTTPException(
                status_code=400,
                detail="Reviewer not found in assigned reviewers or document not found",
            )

        # Fetch document details to get the document name and owner_id
        document_data = documents_collection.find_one({"_id": document_id})
        if not document_data:
            raise HTTPException(
                status_code=404, detail="Document not found after update attempt"
            )
        document_name = document_data.get("document_name", "Unknown Document")
        owner_id = str(
            document_data.get("owner_id")
        )  # Ensure owner_id is string for get_user_by_id

        # Fetch owner details to get their email
        owner_user = get_user_by_id(owner_id)
        if not owner_user:
            raise HTTPException(status_code=404, detail="Document owner not found")

        owner_email = owner_user.get("email")
        owner_name = owner_user.get("name", "Owner")

        # Fetch reviewer details to get their name
        reviewer_user = get_user_by_id(reviewer_id)
        if not reviewer_user:
            raise HTTPException(status_code=404, detail="Reviewer not found")
        reviewer_name = reviewer_user.get("name", "Reviewer")

        if owner_email:
            # Send email notification to the owner
            email_subject = f"Document Released: {document_name}"
            email_body = get_document_released_email_template(
                owner_name=owner_name,
                document_name=document_name,
                reviewer_name=reviewer_name,
            )
            send_sendgrid_email(owner_email, email_subject, email_body, is_html=True)

        return {
            "message": "Reviewer removed successfully from the document and notification sent to owner"
        }

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An unexpected error occurred: {e}"
        )


def add_document_comment_service(version_id: str, comment_data: CommentCreateSchema):
    try:
        # Persist to MongoDB
        db = get_db_connection()
        comments_collection = db["comments"]

        # build the comment dict
        selection_region_dict = {
            "left": comment_data.selection_region.left,
            "top": comment_data.selection_region.top,
            "width": comment_data.selection_region.width,
            "height": comment_data.selection_region.height,
            "page_index": comment_data.selection_region.page_index,
            "selected_text": comment_data.selection_region.selected_text,
        }

        comment_dict = {
            "version_id": version_id,
            "commenter_id": comment_data.commenter_id,
            "commenter_name": comment_data.commenter_name,
            "comment": comment_data.comment,
            "is_resolved": False,
            "replies": [],
            "page_number": comment_data.page_number,
            "selection_region": selection_region_dict,
            "created_at": datetime.now(timezone.utc),
        }

        comments_collection.insert_one(comment_dict)

        return

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def add_comment_reply_service(comment_id_str: str, reply_data: ReplyCreateSchema):
    try:
        # Convert str to ObjectId
        comment_id = ObjectId(comment_id_str)

        # Persist to MongoDB
        db = get_db_connection()
        comments_collection = db["comments"]

        reply_dict = {
            "replier_id": reply_data.replier_id,
            "replier_name": reply_data.replier_name,
            "reply": reply_data.reply,
            "created_at": datetime.now(timezone.utc),
        }

        comments_collection.update_one(
            {
                "_id": comment_id,
            },
            {
                "$push": {"replies": reply_dict},
            },
        )

        return

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def resolve_comment_service(comment_id_str: str):
    try:
        # Convert str to ObjectId
        comment_id = ObjectId(comment_id_str)

        # Persist to MongoDB
        db = get_db_connection()
        comments_collection = db["comments"]

        comments_collection.update_one(
            {
                "_id": comment_id,
            },
            {
                "$set": {
                    "is_resolved": True,
                },
            },
        )

        return

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_document_comments_service(
    version_id: str,
    sort_by: SortOption | None = None,
):
    try:
        # Persist to MongoDB
        db = get_db_connection()
        comments_collection = db["comments"]

        # Define the sort options
        sort_field = None
        sort_order = None

        if sort_by == SortOption.NEWEST_FIRST:
            sort_field = "created_at"
            sort_order = -1
        elif sort_by == SortOption.OLDEST_FIRST:
            sort_field = "created_at"
            sort_order = 1
        elif sort_by == SortOption.A_Z:
            sort_field = "commenter_name"
            sort_order = 1
        elif sort_by == SortOption.Z_A:
            sort_field = "commenter_name"
            sort_order = -1

        # If sort is defined, apply it to the query
        if sort_field:
            comments_cursor = comments_collection.find(
                {"version_id": version_id},
            ).sort(sort_field, sort_order)
        else:
            comments_cursor = comments_collection.find(
                {"version_id": version_id},
            ).sort("created_at", 1)

        comments = []
        for doc in comments_cursor:
            comments.append(
                {
                    "_id": str(doc["_id"]),
                    "version_id": str(doc["version_id"]),
                    "commenter_id": str(doc["commenter_id"]),
                    "commenter_name": doc["commenter_name"],
                    "comment": doc.get("comment"),
                    "is_resolved": doc.get("is_resolved"),
                    "replies": doc.get("replies"),
                    "page_number": doc.get("page_number"),
                    "selection_region": doc.get("selection_region"),
                    "created_at": doc["created_at"].isoformat(),
                }
            )

        return comments

    except PyMongoError as e:
        # Database-level error
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_document_comparison_result_service(comparison_id_str: str):
    """
    Retrieves a document comparison result by its ID.
    """
    try:
        comparison_id = ObjectId(comparison_id_str)
        db = get_db_connection()
        comparison_collection = db["document_comparisons"]

        result = comparison_collection.find_one({"_id": comparison_id})
        if not result:
            raise HTTPException(status_code=404, detail="Comparison result not found")

        result["_id"] = str(result["_id"])
        # Convert ObjectId fields within the result if necessary, e.g., version1_id, version2_id
        if "version1_id" in result and isinstance(result["version1_id"], ObjectId):
            result["version1_id"] = str(result["version1_id"])
        if "version2_id" in result and isinstance(result["version2_id"], ObjectId):
            result["version2_id"] = str(result["version2_id"])
        # Ensure GCS links are always present in the result, even if None in DB
        result["gcs_link_version1"] = result.get("gcs_link_version1")
        result["gcs_link_version2"] = result.get("gcs_link_version2")

        return result

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception as e:
        raise HTTPException(
            status_code=400, detail=f"Invalid comparison ID or other error: {e}"
        )


def get_document_by_id(document_id_str: str, db: Database) -> Optional[dict]:
    """
    Retrieves a document by its ID.
    """
    try:
        document_id = ObjectId(document_id_str)
        documents_collection = db["documents"]
        document = documents_collection.find_one({"_id": document_id})
        if document:
            document["_id"] = str(document["_id"])
            return document
        return None
    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An unexpected error occurred: {e}"
        )
