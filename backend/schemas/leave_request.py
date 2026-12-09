from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, model_validator


class LeaveRequestCreate(BaseModel):
    employee_id: int
    leave_type_id: int
    start_date: date
    end_date: date
    total_days: Decimal
    reason: str | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("End date cannot be earlier than start date")

        if self.total_days <= 0:
            raise ValueError("Total days must be greater than zero")

        return self


class LeaveRequestUpdate(BaseModel):
    start_date: date | None = None
    end_date: date | None = None
    total_days: Decimal | None = None
    reason: str | None = None


class LeaveRequestDecision(BaseModel):
    approved_by: int
    status: Literal["Approved", "Rejected"]
    rejection_reason: str | None = None


class LeaveRequestResponse(BaseModel):
    leave_id: int
    employee_id: int
    leave_type_id: int
    approved_by: int | None
    start_date: date
    end_date: date
    total_days: Decimal
    reason: str | None
    status: str
    rejection_reason: str | None
    approved_at: datetime | None
    created_at: datetime | None

    model_config = ConfigDict(from_attributes=True)