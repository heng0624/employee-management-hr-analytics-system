
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import select

from database import get_db
from auth import allow_hr

from models.employee import Employee
from models.audit_log import AuditLog

from schemas.audit_log import AuditLogResponse


router = APIRouter(
    prefix="/audit-logs",
    tags=["Audit Logs"]
)


# 1. GET ALL AUDIT LOGS
@router.get("/", response_model=list[AuditLogResponse])
def get_audit_logs(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    logs = db.scalars(
        select(AuditLog)
        .order_by(
            AuditLog.created_at.desc(),
            AuditLog.audit_log_id.desc()
        )
        .offset(skip)
        .limit(limit)
    ).all()

    return logs


# 2. GET AUDIT LOG BY ID
@router.get(
    "/{audit_log_id}",
    response_model=AuditLogResponse
)
def get_audit_log(
    audit_log_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    log = db.get(AuditLog, audit_log_id)

    if log is None:
        raise HTTPException(
            status_code=404,
            detail="Audit log not found."
        )

    return log
