
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class AuditLogResponse(BaseModel):
    audit_log_id: int
    employee_id: int | None
    action: str
    entity_name: str | None
    record_id: int | None
    details: dict[str, Any] | None
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
