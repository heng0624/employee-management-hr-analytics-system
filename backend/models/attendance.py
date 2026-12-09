
from sqlalchemy import (
    Column, Integer, String, Date, Time, DateTime,
    ForeignKey, Identity, UniqueConstraint, CheckConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Attendance(Base):
    __tablename__ = "attendance"

    __table_args__ = (
        UniqueConstraint(
            "employee_id",
            "attendance_date",
            name="attendance_employee_id_attendance_date_key"
        ),
        CheckConstraint(
            "status IN ('Present', 'Absent', 'Late', 'On Leave')",
            name="attendance_status_check"
        ),
        CheckConstraint(
            "(check_out IS NULL) OR (check_in IS NULL) OR (check_out >= check_in)",
            name="attendance_check"
        ),
    )

    attendance_id = Column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    employee_id = Column(
        Integer,
        ForeignKey("employees.employee_id"),
        nullable=False
    )

    attendance_date = Column(Date, nullable=False)
    check_in = Column(Time, nullable=True)
    check_out = Column(Time, nullable=True)

    status = Column(String, nullable=False)

    created_at = Column(
        DateTime,
        server_default=func.current_timestamp()
    )

    employee = relationship(
        "Employee",
        back_populates="attendances"
    )
