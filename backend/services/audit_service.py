
from typing import Any

from sqlalchemy.orm import Session

from models.audit_log import AuditLog


def create_audit_log(
    db: Session,
    employee_id: int | None,
    action: str,
    entity_name: str | None = None,
    record_id: int | None = None,
    details: dict[str, Any] | None = None
):
    """
    Add an audit log record.
    The caller is responsible for committing the transaction.
    """

    audit_log = AuditLog(
        employee_id=employee_id,
        action=action,
        entity_name=entity_name,
        record_id=record_id,
        details=details
    )

    db.add(audit_log)
    db.flush()

    return audit_log
