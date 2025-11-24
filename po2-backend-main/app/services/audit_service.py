from datetime import datetime, timezone

from fastapi import HTTPException
from pymongo.errors import PyMongoError

from infrastructure.db.connection import get_db_connection


def add_audit_history(
    status: str,
    version_name: str,
    document_id: str,
    role: str | None = None,
    by_user_name: str | None = None,
    to_user_name: str | None = None,
):
    try:
        db = get_db_connection()
        audits_collection = db["audits"]

        # Convert to dict
        audit_dict = {
            "document_id": document_id,
            "version_name": version_name,
            "status": status,
            "created_at": datetime.now(timezone.utc),
        }

        if role is not None:
            audit_dict["role"] = role

        if by_user_name is not None:
            audit_dict["by_user_name"] = by_user_name

        if to_user_name is not None:
            audit_dict["to_user_name"] = to_user_name

        # DB operations
        audits_collection.insert_one(audit_dict)

        return {"message": "Audit added successfully"}

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


def get_all_audit_history(document_id: str):
    try:
        db = get_db_connection()
        audits_collection = db["audits"]

        # DB operations
        audits_cursor = audits_collection.find(
            {
                "document_id": document_id,
            },
        ).sort("created_at", -1)

        audits = []
        for audit in audits_cursor:
            audit["_id"] = str(audit["_id"])
            audit["document_id"] = str(audit["document_id"])

            audits.append(audit)

        return audits

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
