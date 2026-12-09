
from sqlalchemy import (
    Column, Integer, Numeric, ForeignKey, Identity,
    UniqueConstraint, CheckConstraint, Computed
)
from sqlalchemy.orm import relationship

from database import Base


class LeaveBalance(Base):
    __tablename__ = "leave_balances"

    __table_args__ = (
        UniqueConstraint(
            "employee_id",
            "leave_type_id",
            "year",
            name="leave_balances_employee_id_leave_type_id_year_key"
        ),
        CheckConstraint(
            "entitled_days >= 0",
            name="leave_balances_entitled_days_check"
        ),
        CheckConstraint(
            "used_days >= 0",
            name="leave_balances_used_days_check"
        ),
        CheckConstraint(
            "used_days <= entitled_days",
            name="leave_balances_used_days_entitled_check"
        ),
    )

    leave_balance_id = Column(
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

    year = Column(
        Integer,
        nullable=False
    )

    entitled_days = Column(
        Numeric,
        nullable=False,
        default=0,
        server_default="0"
    )

    used_days = Column(
        Numeric,
        nullable=False,
        default=0,
        server_default="0"
    )

    remaining_days = Column(
        Numeric,
        Computed("entitled_days - used_days", persisted=True)
    )

    employee = relationship(
        "Employee",
        back_populates="leave_balances"
    )

    leave_type = relationship(
        "LeaveType",
        back_populates="leave_balances"
    )
