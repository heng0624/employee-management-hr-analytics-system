
from sqlalchemy import (
    Column, Integer, String, Text, Numeric,
    Identity, CheckConstraint
)
from sqlalchemy.orm import relationship

from database import Base


class LeaveType(Base):
    __tablename__ = "leave_types"

    __table_args__ = (
        CheckConstraint(
            "default_entitled_days >= 0",
            name="leave_types_default_entitled_days_check"
        ),
    )

    leave_type_id = Column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    leave_name = Column(
        String,
        nullable=False,
        unique=True
    )

    description = Column(Text, nullable=True)

    default_entitled_days = Column(
        Numeric,
        nullable=False,
        default=0,
        server_default="0"
    )

    leave_requests = relationship(
        "LeaveRequest",
        back_populates="leave_type"
    )

    leave_balances = relationship(
        "LeaveBalance",
        back_populates="leave_type"
    )
