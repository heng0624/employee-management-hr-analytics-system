
from sqlalchemy import (
    Column, Integer, String, DateTime,
    ForeignKey, Identity
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    audit_log_id = Column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    employee_id = Column(
        Integer,
        ForeignKey("employees.employee_id", ondelete="SET NULL"),
        nullable=True
    )

    action = Column(
        String,
        nullable=False
    )

    entity_name = Column(
        String,
        nullable=True
    )

    record_id = Column(
        Integer,
        nullable=True
    )

    details = Column(
        JSONB,
        nullable=True
    )

    created_at = Column(
        DateTime,
        server_default=func.current_timestamp()
    )

    employee = relationship(
        "Employee",
        back_populates="audit_logs"
    )
