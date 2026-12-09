
from sqlalchemy import (
    Column, Integer, String, Text, Date, DateTime,
    Numeric, ForeignKey, Identity, CheckConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class LeaveRequest(Base):
    __tablename__ = "leave_requests"

    __table_args__ = (
        CheckConstraint(
            "end_date >= start_date",
            name="leave_requests_date_check"
        ),
        CheckConstraint(
            "total_days > 0",
            name="leave_requests_total_days_check"
        ),
        CheckConstraint(
            "status IN ('Pending', 'Approved', 'Rejected', 'Cancelled')",
            name="leave_requests_status_check"
        ),
    )

    leave_id = Column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    employee_id = Column(
        Integer,
        ForeignKey("employees.employee_id"),
        nullable=False
    )

    leave_type_id = Column(
        Integer,
        ForeignKey("leave_types.leave_type_id"),
        nullable=False
    )

    approved_by = Column(
        Integer,
        ForeignKey("employees.employee_id"),
        nullable=True
    )

    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)

    total_days = Column(Numeric, nullable=False)

    reason = Column(Text, nullable=True)

    status = Column(
        String,
        nullable=False,
        server_default="Pending"
    )

    rejection_reason = Column(Text, nullable=True)

    approved_at = Column(DateTime, nullable=True)

    created_at = Column(
        DateTime,
        server_default=func.current_timestamp()
    )

    # Employee who submitted the request
    employee = relationship(
        "Employee",
        back_populates="leave_requests",
        foreign_keys=[employee_id]
    )

    # # Employee who approved the request
    approver = relationship(
        "Employee",
        back_populates="approved_leave_requests",
        foreign_keys=[approved_by]
    )

    leave_type = relationship(
        "LeaveType",
        back_populates="leave_requests"
    )
