from datetime import date, datetime, timezone
from typing import Any, List, Optional

from bson import ObjectId
from fastapi import HTTPException
from infrastructure.db.connection import get_db_connection
from models.project_model import ProjectModel
from pymongo.database import Database  # Import Database
from pymongo.errors import PyMongoError
from schemas.project_schema import SortOption


def create_project_service(
    client_id: str,
    owner_id: str,
    name: str,
):
    try:
        # Build the project model
        project_data = ProjectModel(
            client_id=client_id,
            owner_id=owner_id,
            name=name,
        )

        # Convert to dict
        project_dict = project_data.model_dump(exclude_unset=True)

        # Add timestamps
        project_dict["created_at"] = datetime.now(timezone.utc)
        project_dict["updated_at"] = datetime.now(timezone.utc)

        # DB operations
        db = get_db_connection()
        projects_collection = db["projects"]

        result = projects_collection.insert_one(project_dict)

        project_dict["_id"] = str(result.inserted_id)
        return project_dict

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_project_by_id(project_id_str: str, db: Database) -> Optional[dict]:
    """
    Retrieves a project by its ID.
    """
    try:
        project_id = ObjectId(project_id_str)
        projects_collection = db["projects"]
        project = projects_collection.find_one({"_id": project_id})
        if project:
            project["_id"] = str(project["_id"])
            return project
        return None
    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An unexpected error occurred: {e}"
        )


def get_all_projects_service(
    client_id: str,
    user_id: str,
    assigned_to_me: bool | None = None,
    unassigned: bool | None = None,
    sort_by: SortOption | None = None,
    document_type: str | None = None,
    created_on: str | None = None,
    target_audience: List[str] | None = None,
    product_mention: List[str] | None = None,
    is_released: bool | None = None,
) -> Optional[List[dict]]:
    try:
        db = get_db_connection()
        projects_collection = db["projects"]
        documents_collection = db["documents"]

        # Coerce None→False so we only filter when True
        assigned_filter = bool(assigned_to_me)
        unassigned_filter = bool(unassigned)

        # Build the base project query
        project_query: dict[str, Any] = {"client_id": client_id}
        if not (assigned_filter or unassigned_filter):
            project_query["owner_id"] = user_id

        # Build the document filters
        doc_filters: dict[str, Any] = {}
        if document_type:
            doc_filters["document_type"] = document_type

        if created_on:
            try:
                created_on_date = datetime.fromisoformat(created_on)
                doc_filters["first_use_date"] = {"$gte": created_on_date}
            except ValueError:
                pass

        if target_audience:
            doc_filters["target_audience"] = {"$in": target_audience}

        if product_mention:
            doc_filters["product_mention"] = {"$in": product_mention}

        # Determine project sort
        sort_field, sort_order = None, None
        if sort_by == SortOption.NEWEST_FIRST:
            sort_field, sort_order = "created_at", -1
        elif sort_by == SortOption.OLDEST_FIRST:
            sort_field, sort_order = "created_at", 1
        elif sort_by == SortOption.A_Z:
            sort_field, sort_order = "name", 1
        elif sort_by == SortOption.Z_A:
            sort_field, sort_order = "name", -1

        # Fetch projects
        cursor = projects_collection.find(project_query)
        if sort_field:
            cursor = cursor.sort(sort_field, sort_order)

        projects: List[dict] = []

        for proj in cursor:
            pid = str(proj["_id"])

            # Only include if there exists at least one document matching our doc_filters
            document_query = {"project_id": pid, **doc_filters}
            if not documents_collection.find_one(document_query):
                continue

            # Fetch all documents for this project
            project_documents_cursor = documents_collection.find({"project_id": pid})
            has_doc_assigned_to_user = False
            has_doc_unassigned = False

            for doc in project_documents_cursor:
                assigned_reviewers = doc.get("assigned_reviewers", [])
                is_released = doc.get("isReleased", False)

                if not assigned_reviewers and is_released:
                    has_doc_unassigned = True

                if user_id in assigned_reviewers:
                    has_doc_assigned_to_user = True

            # Apply filtering logic based on any-matching documents
            if assigned_filter and not has_doc_assigned_to_user:
                continue
            if unassigned_filter and not has_doc_unassigned:
                continue

            # Populate additional fields
            proj["_id"] = pid
            proj["no_of_documents"] = documents_collection.count_documents(
                {"project_id": pid}
            )
            projects.append(proj)

        return projects

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_all_projects_name_service(client_id: str, user_id: str) -> Optional[List[dict]]:
    try:
        db = get_db_connection()
        projects_collection = db["projects"]

        # Filter by client_id
        projects_cursor = projects_collection.find(
            {"client_id": client_id, "owner_id": user_id},
            {"name": 1},
        )

        projects = []
        for project in projects_cursor:
            project["_id"] = str(project["_id"])
            projects.append(project)

        return projects

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def delete_project_service(project_id_str: str):
    try:
        # Convert string to ObjectId
        project_id = ObjectId(project_id_str)

        db = get_db_connection()
        projects_collection = db["projects"]
        documents_collection = db["documents"]
        document_versions_collection = db["document_versions"]

        # Delete document_versions based on project_id_str
        document_versions_collection.delete_many(
            {"project_id": project_id_str},
        )

        # Delete documents based on project_id_str
        documents_collection.delete_many(
            {"project_id": project_id_str},
        )

        # Delete project based on project_id
        projects_collection.delete_one(
            {"_id": project_id},
        )

        return {
            "message": "Project and associated documents and versions deleted successfully"
        }

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_project_documents_service(
    project_id_str: str,
    sort_by: SortOption | None = None,
    document_status: List[str] | None = None,
    document_type: str | None = None,
    first_use_date: datetime | None = None,
    as_of_date: datetime | None = None,
    content_update_freq: List[str] | None = None,
    assigned_to: List[str] | None = None,
    target_audience: List[str] | None = None,
    product_mention: List[str] | None = None,
):
    try:
        # Convert string to ObjectId
        project_id = ObjectId(project_id_str)

        db = get_db_connection()
        projects_collection = db["projects"]
        documents_collection = db["documents"]
        versions_collection = db["document_versions"]

        # Fetch the project
        project = projects_collection.find_one({"_id": project_id})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Convert project _id to string
        project["_id"] = str(project["_id"])

        # Build document query filters
        doc_query: dict[str, Any] = {"project_id": project_id_str}

        if document_status:
            doc_query["status"] = {"$in": document_status}

        if document_type:
            doc_query["document_type"] = document_type

        if first_use_date:
            doc_query["first_use_date"] = {"$gte": first_use_date}

        if as_of_date:
            doc_query["as_of_date"] = {"$gte": as_of_date}

        if content_update_freq:
            doc_query["content_update_freq"] = {"$in": content_update_freq}

        if assigned_to:
            doc_query["assigned_reviewers"] = {"$elemMatch": {"$in": assigned_to}}

        if target_audience:
            doc_query["target_audience"] = {"$in": target_audience}

        if product_mention:
            doc_query["product_mention"] = {"$in": product_mention}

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
            sort_field = "document_name"
            sort_order = 1
        elif sort_by == SortOption.Z_A:
            sort_field = "document_name"
            sort_order = -1

        # If sort is defined, apply it to the query
        if sort_field:
            documents_cursor = documents_collection.find(
                {"project_id": project_id_str}
            ).sort(sort_field, sort_order)
        else:
            documents_cursor = documents_collection.find(doc_query)

        documents = []
        for document in documents_cursor:
            document["_id"] = str(document["_id"])
            document["project_id"] = str(document["project_id"])
            document["client_id"] = str(document["client_id"])
            document["owner_id"] = str(document["owner_id"])

            # Count the number of versions for this document
            version_count = versions_collection.count_documents(
                {"document_id": str(document["_id"])}
            )
            document["no_of_versions"] = version_count

            documents.append(document)

        # Attach documents to the project
        project["documents"] = documents

        return project

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
