from datetime import datetime, timezone
from typing import Optional

from bson import ObjectId
from fastapi import HTTPException
from pymongo.database import Database
from pymongo.errors import PyMongoError

from infrastructure.db.connection import get_db_connection
from models.user_model import UserModel


def get_current_user_service(email: str) -> Optional[dict]:
    try:
        # Get a connection to the database
        db = get_db_connection()

        # Get the users collection
        users_collection = db["users"]

        # Fetch the user by email from the "users" collection
        user = users_collection.find_one({"email": email})

        if user is None:
            # Return None if no user is found
            return None

        # Optionally, format the user data (e.g., convert ObjectId to string)
        user["_id"] = str(user["_id"])
        return user

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_current_user_service_by_id(user_id: str) -> Optional[dict]:
    try:
        # Get a connection to the database
        db = get_db_connection()

        # Get the users collection
        users_collection = db["users"]

        # Fetch the user by email from the "users" collection
        user = users_collection.find_one({"_id": ObjectId(user_id)})

        # Return None if no user is found
        if user is None:
            return None

        # Optionally, format the user data (e.g., convert ObjectId to string)
        user["_id"] = str(user["_id"])
        return user

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def create_user_service(
    email: str,
    client_id: str,
    name: str,
    phone: str,
    gender: str,
    image: str,
    roles: Optional[list] = None,
) -> Optional[dict]:
    try:
        # Validate and create the UserModel instance
        user_data = UserModel(
            email=email,
            client_id=client_id,
            name=name,
            phone=phone,
            gender=gender,
            image=image,
            roles=roles or ["user"],
            last_login_at=None,
        )

        # Convert UserModel instance to a dictionary (with validated data)
        user_dict = user_data.model_dump(exclude_unset=True)

        # Add creation timestamp
        user_dict["created_at"] = datetime.now(timezone.utc)
        user_dict["updated_at"] = datetime.now(timezone.utc)

        # Remove dob and take it from input
        user_dict["dob"] = datetime.now(timezone.utc)

        # Get a connection to the database
        db = get_db_connection()

        # Get the users collection
        users_collection = db["users"]

        # Check if the email already exists in the database
        existing_user = users_collection.find_one({"email": email})
        if existing_user:
            return {"error": "User with this email already exists"}

        # Insert the new user into the database
        result = db["users"].insert_one(user_dict)

        # Return the newly created user with _id converted to string
        user_dict["_id"] = str(result.inserted_id)
        return user_dict

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_reviewers_service(client_id: str):
    try:
        db = get_db_connection()
        users_collection = db["users"]

        # Fetch users with a role of "reviewer" and matching client_id
        users_cursor = users_collection.find(
            {
                "client_id": client_id,
                "roles.0": "reviewer",
            }
        )

        reviewers = []
        for user in users_cursor:
            user["_id"] = str(user["_id"])
            user["client_id"] = str(user["client_id"])

            reviewers.append(user)

        return {
            "reviewers": reviewers,
        }

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_owner_dashboard_stats_service(client_id: str, user_id: str):
    try:
        db = get_db_connection()
        projects_collection = db["projects"]
        documents_collection = db["documents"]
        document_versions_collection = db["document_versions"]

        # Fetch related projects
        projects_cursor = projects_collection.find(
            {
                "client_id": client_id,
                "owner_id": user_id,
            }
        ).sort("updated_at", -1)

        # Fetch related documents
        documents_cursor = documents_collection.find(
            {
                "client_id": client_id,
                "owner_id": user_id,
            }
        ).sort("updated_at", -1)

        documents = []
        projects = []
        count_in_review = 0
        count_approved = 0
        count_need_action_plan = 0

        # We will collect project_ids to later count distinct ones
        project_ids_set = set()
        for document in documents_cursor:
            document["_id"] = str(document["_id"])
            document["project_id"] = str(document["project_id"])
            document["client_id"] = str(document["client_id"])
            document["owner_id"] = str(document["owner_id"])

            status = document.get("status", "").lower()
            if status == "in_compliance_review":
                count_in_review += 1
            elif status == "approved":
                count_approved += 1

            # Check if latest version is NOT approved
            latest_version = document_versions_collection.find_one(
                {"document_id": str(document["_id"]), "is_latest": True}
            )
            if latest_version:
                if latest_version.get("status", "").lower() == "not_approved":
                    count_need_action_plan += 1

            project_ids_set.add(document["project_id"])
            documents.append(document)

        for project in projects_cursor:
            project["_id"] = str(project["_id"])
            project["client_id"] = str(project["client_id"])
            project["owner_id"] = str(project["owner_id"])

            projects.append(project)

        return {
            "document_in_review": count_in_review,
            "document_approved": count_approved,
            "document_need_action_plan": count_need_action_plan,
            "no_of_projects": len(project_ids_set),
            "documents": documents,
            "projects": projects,
        }

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_reviewer_dashboard_stats_service(client_id: str, user_id: str):
    try:
        db = get_db_connection()
        documents_collection = db["documents"]
        documents_version_collection = db["document_versions"]
        projects_collection = db["projects"]

        # Project-level sets for compliance and regulatory review
        projects_in_compliance_review = set()
        projects_in_regulatory_review = set()
        projects_need_regulatory_filing = set()

        assigned_projects = []
        unassigned_projects = []

        count_in_compliance_review_assigned_projects = 0

        project_cursor = projects_collection.find({"client_id": client_id})

        for project in project_cursor:
            pid = str(project["_id"])
            project["_id"] = pid

            # Get all documents under this project
            project_docs = list(documents_collection.find({"project_id": pid}))
            
            if not project_docs:
                continue

            # Track if this project hits any of our statuses
            has_compliance_review = False
            has_regulatory_review = False
            needs_filing = False

            # Track the assigned_to_me projects and unassigned_projects
            has_doc_assigned_to_user = False
            has_doc_unassigned = False

            for doc in project_docs:
                doc_status = doc.get("status", "").lower()

                if doc_status == "in_compliance_review":
                    has_compliance_review = True

                if doc_status == "in_regulatory_review":
                    has_regulatory_review = True

                if doc.get("status") == "approved" and (
                    "regulatory_filing" not in doc or doc["regulatory_filing"] is False
                ):
                    needs_filing = True

                reviewers = doc.get("assigned_reviewers", []) or []
                is_released = doc.get("isReleased", False)

                if not reviewers and is_released:
                    has_doc_unassigned = True
                if user_id in reviewers:
                    has_doc_assigned_to_user = True

            if has_compliance_review:
                projects_in_compliance_review.add(pid)
            if has_regulatory_review:
                projects_in_regulatory_review.add(pid)
            if needs_filing:
                projects_need_regulatory_filing.add(pid)

            project["no_of_documents"] = len(project_docs)

            if has_doc_assigned_to_user:
                assigned_projects.append(project)

            if has_doc_unassigned:
                unassigned_projects.append(project)

        # Calculate count of not_approved documents within assigned projects
        count_not_approved_assigned_projects = 0
        for project in assigned_projects:
            project_id = project["_id"]
            not_approved_docs_in_project = documents_version_collection.count_documents(
                {
                    "project_id": project_id,
                    "status": "not_approved",
                    "is_latest": True,
                }
            )
            count_not_approved_assigned_projects += not_approved_docs_in_project

            in_compliance_review_docs_in_project = documents_collection.count_documents(
                {
                    "project_id": project_id,
                    "status": "in_compliance_review",
                }
            )
            count_in_compliance_review_assigned_projects += in_compliance_review_docs_in_project

        return {
            "document_in_compliance_review": count_in_compliance_review_assigned_projects,
            "document_in_regulatory_review": len(projects_in_regulatory_review),
            "no_of_unassigned_projects": len(unassigned_projects),
            "need_regulatory_filing": len(projects_need_regulatory_filing),
            "document_not_approved": count_not_approved_assigned_projects,
            "document_in_compliance_review_assigned": count_in_compliance_review_assigned_projects,
            "assigned_documents": assigned_projects,
            "unassigned_documents": unassigned_projects,
        }

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_user_by_id(user_id_str: str) -> Optional[dict]:
    """
    Retrieves a user by their ID.
    """
    try:
        user_id = ObjectId(user_id_str)

        db = get_db_connection()
        users_collection = db["users"]
        user = users_collection.find_one({"_id": user_id})
        if user:
            user["_id"] = str(user["_id"])
            return user
        return None
    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An unexpected error occurred: {e}"
        )
