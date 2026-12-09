
from sqlalchemy import Column, Integer, String, Text, DateTime, Identity
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Department(Base):
    __tablename__ = "departments"

    department_id = Column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    department_name = Column(
        String,
        nullable=False,
        unique=True
    )

    description = Column(Text, nullable=True)

    created_at = Column(
        DateTime,
        server_default=func.current_timestamp()
    )

    # One department can have many employees
    employees = relationship(
        "Employee",
        back_populates="department"
    )
