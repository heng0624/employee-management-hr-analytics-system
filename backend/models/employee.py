
from sqlalchemy import (
    Column, Integer, String, Date, DateTime,
    ForeignKey, Identity, CheckConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Employee(Base):
    __tablename__ = "employees"

    __table_args__ = (
        CheckConstraint(
            "role IN ('Admin', 'HR Manager', 'Employee')",
            name="employees_role_check"
        ),
        CheckConstraint(
            "employment_status IN ('Active', 'Inactive', 'Resigned')",
            name="employees_employment_status_check"
        ),
    )

    # Primary key
    employee_id = Column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    # Foreign key
    department_id = Column(
        Integer,
        ForeignKey("departments.department_id"),
        nullable=False
    )

    # Employee information
    employee_name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=False, unique=True)
    password_hash = Column(String, nullable=False)

    role = Column(String(50), nullable=False)
    job_title = Column(String(100), nullable=True)
    phone = Column(String(30), nullable=True)

    hire_date = Column(Date, nullable=False)

    employment_status = Column(
        String(20),
        nullable=False,
        default="Active"
    )

    created_at = Column(
        DateTime,
        server_default=func.current_timestamp()
    )

    # Relationship with Department
    department = relationship(
        "Department",
        back_populates="employees"
    )

    # Relationship with Attendance
    attendances = relationship(
        "Attendance",
        back_populates="employee"
    )

    # Employee's submitted leave requests
    leave_requests = relationship(
        "LeaveRequest",
        back_populates="employee",
        foreign_keys="LeaveRequest.employee_id"
    )

    # Leave requests approved by this employee
    approved_leave_requests = relationship(
        "LeaveRequest",
        back_populates="approver",
        foreign_keys="LeaveRequest.approved_by"
    )

    # Relationship with Leave Balances
    leave_balances = relationship(
        "LeaveBalance",
        back_populates="employee"
    )

    # Relationship with Audit Logs
    audit_logs = relationship(
        "AuditLog",
        back_populates="employee"
    )
