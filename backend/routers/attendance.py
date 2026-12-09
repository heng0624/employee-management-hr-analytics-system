
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from auth import allow_hr, allow_all_users
from database import get_db

from models.employee import Employee
from models.attendance import Attendance

from schemas.attendance import (
    AttendanceCreate,
    AttendanceUpdate,
    AttendanceResponse,
    validate_attendance_fields
)

from services.audit_service import create_audit_log


router = APIRouter(
    prefix="/attendance",
    tags=["Attendance"]
)


# 1. CREATE ATTENDANCE
# Admin and HR Manager only
@router.post(
    "/",
    response_model=AttendanceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_attendance(
    attendance_data: AttendanceCreate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    existing_record = db.scalar(
        select(Attendance).where(
            Attendance.employee_id == attendance_data.employee_id,
            Attendance.attendance_date == attendance_data.attendance_date
        )
    )

    if existing_record:
        raise HTTPException(
            status_code=409,
            detail="Attendance record already exists for this employee and date."
        )

    new_attendance = Attendance(**attendance_data.model_dump())

    try:
        db.add(new_attendance)
        db.flush()

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="CREATE",
            entity_name="Attendance",
            record_id=new_attendance.attendance_id,
            details={
                "attendance_employee_id": new_attendance.employee_id,
                "attendance_date": new_attendance.attendance_date.isoformat(),
                "status": new_attendance.status
            }
        )

        db.commit()
        db.refresh(new_attendance)

        return new_attendance

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Unable to create attendance. Check employee ID and attendance information."
        )

    except Exception:
        db.rollback()
        raise


# 2. GET ATTENDANCE RECORDS
# Admin and HR Manager: View all records
# Employee: View only their own records
@router.get("/", response_model=list[AttendanceResponse])
def get_attendance_records(
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_all_users)
):
    query = select(Attendance)

    if current_user.role == "Employee":
        query = query.where(
            Attendance.employee_id == current_user.employee_id
        )

    records = db.scalars(
        query.order_by(
            Attendance.attendance_date.desc(),
            Attendance.attendance_id
        )
    ).all()

    return records


# 3. GET ATTENDANCE BY ID
# Admin and HR Manager: View any record
# Employee: View only their own record
@router.get("/{attendance_id}", response_model=AttendanceResponse)
def get_attendance(
    attendance_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_all_users)
):
    attendance = db.get(Attendance, attendance_id)

    if attendance is None:
        raise HTTPException(
            status_code=404,
            detail="Attendance record not found."
        )

    if (
        current_user.role == "Employee"
        and attendance.employee_id != current_user.employee_id
    ):
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to access another employee's attendance record."
        )

    return attendance


# 4. UPDATE ATTENDANCE
# Admin and HR Manager only
@router.put(
    "/{attendance_id}",
    response_model=AttendanceResponse
)
def update_attendance(
    attendance_id: int,
    attendance_data: AttendanceUpdate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    attendance = db.get(Attendance, attendance_id)

    if attendance is None:
        raise HTTPException(
            status_code=404,
            detail="Attendance record not found."
        )

    update_data = attendance_data.model_dump(exclude_unset=True)

    # Determine final attendance values after update
    new_status = update_data.get(
        "status",
        attendance.status
    )

    new_check_in = update_data.get(
        "check_in",
        attendance.check_in
    )

    new_check_out = update_data.get(
        "check_out",
        attendance.check_out
    )

    # Validate the final attendance record
    try:
        validate_attendance_fields(
            new_status,
            new_check_in,
            new_check_out
        )

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    try:
        for field, value in update_data.items():
            setattr(attendance, field, value)

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="UPDATE",
            entity_name="Attendance",
            record_id=attendance.attendance_id,
            details={
                "updated_fields": list(update_data.keys()),
                "attendance_employee_id": attendance.employee_id
            }
        )

        db.commit()
        db.refresh(attendance)

        return attendance

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Unable to update attendance. Check employee ID, date and attendance information."
        )

    except Exception:
        db.rollback()
        raise


# 5. DELETE ATTENDANCE
# Admin and HR Manager only
@router.delete("/{attendance_id}")
def delete_attendance(
    attendance_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    attendance = db.get(Attendance, attendance_id)

    if attendance is None:
        raise HTTPException(
            status_code=404,
            detail="Attendance record not found."
        )

    try:
        attendance_details = {
            "attendance_employee_id": attendance.employee_id,
            "attendance_date": attendance.attendance_date.isoformat(),
            "status": attendance.status
        }

        attendance_id_value = attendance.attendance_id

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="DELETE",
            entity_name="Attendance",
            record_id=attendance_id_value,
            details=attendance_details
        )

        db.delete(attendance)
        db.commit()

        return {
            "message": "Attendance record deleted successfully."
        }

    except Exception:
        db.rollback()
        raise
