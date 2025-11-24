from configuration import settings
from infrastructure.db.connection import get_db_connection


async def get_review_record(version_id: str, fields=None):
    db = get_db_connection()
    reviews = db["ai-compliance-pre-check"]

    proj = {"_id": 0}
    if fields:
        for f in fields:
            proj[f] = 1
    return reviews.find_one({"version_id": version_id}, proj)


async def update_review_record_status(version_id: str, status: str):
    db = get_db_connection()
    reviews = db["ai-compliance-pre-check"]

    reviews.update_one({"version_id": version_id}, {"$set": {"status": status}})


async def create_review_record(version_id: str, initial_data: dict):
    db = get_db_connection()
    reviews = db["ai-compliance-pre-check"]

    reviews.insert_one({"version_id": version_id, **initial_data})
