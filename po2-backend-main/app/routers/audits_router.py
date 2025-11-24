from fastapi import APIRouter

from services.audit_service import get_all_audit_history

audits_router = APIRouter()


@audits_router.get("/{document_id}")
def get_audit_logs(document_id: str):
    audits = get_all_audit_history(document_id=document_id)

    return {"audits": audits}
