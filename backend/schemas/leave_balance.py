
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class LeaveBalanceCreate(BaseModel):
    employee_id: int = Field(gt=0)
    leave_type_id: int = Field(gt=0)
    year: int = Field(gt=0)

    entitled_days: Decimal = Field(ge=0)
    used_days: Decimal = Field(default=Decimal("0"), ge=0)

    @model_validator(mode="after")
    def validate_used_days(self):
        if self.used_days > self.entitled_days:
            raise ValueError(
                "Used days cannot exceed entitled days."
            )
        return self


class LeaveBalanceUpdate(BaseModel):
    entitled_days: Decimal = Field(ge=0)


class LeaveBalanceResponse(BaseModel):
    leave_balance_id: int
    employee_id: int
    leave_type_id: int
    year: int
    entitled_days: Decimal
    used_days: Decimal
    remaining_days: Decimal

    model_config = ConfigDict(from_attributes=True)
