from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class LeaveTypeCreate(BaseModel):
    leave_name: str
    description: str | None = None
    default_entitled_days: Decimal = Decimal("0")


class LeaveTypeUpdate(BaseModel):
    leave_name: str | None = None
    description: str | None = None
    default_entitled_days: Decimal | None = None


class LeaveTypeResponse(BaseModel):
    leave_type_id: int
    leave_name: str
    description: str | None
    default_entitled_days: Decimal

    model_config = ConfigDict(from_attributes=True)