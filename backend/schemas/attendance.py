
from datetime import date, time, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, model_validator


class AttendanceCreate(BaseModel):
    employee_id: int
    attendance_date: date
    check_in: time | None = None
    check_out: time | None = None

    status: Literal[
        "Present",
        "Absent",
        "Late",
        "On Leave"
    ]

    @model_validator(mode="after")
    def validate_attendance(self):
        validate_attendance_fields(
            self.status,
            self.check_in,
            self.check_out
        )
        return self


class AttendanceUpdate(BaseModel):
    employee_id: int | None = None
    attendance_date: date | None = None
    check_in: time | None = None
    check_out: time | None = None

    status: Literal[
        "Present",
        "Absent",
        "Late",
        "On Leave"
    ] | None = None




class AttendanceResponse(BaseModel):
    attendance_id: int
    employee_id: int
    attendance_date: date
    check_in: time | None
    check_out: time | None
    status: str
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


def validate_attendance_fields(
    attendance_status,
    check_in,
    check_out
):
    if check_in is not None and check_out is not None:
        if check_out <= check_in:
            raise ValueError(
                "Check-out time must be later than check-in time."
            )

    if attendance_status in ["Absent", "On Leave"]:
        if check_in is not None or check_out is not None:
            raise ValueError(
                "Check-in and check-out must be empty for Absent or On Leave."
            )

    if attendance_status in ["Present", "Late"]:
        if check_in is None:
            raise ValueError(
                "Check-in time is required for Present or Late attendance."
            )
