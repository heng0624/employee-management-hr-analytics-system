
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from database import get_db
from auth import allow_hr
from models.employee import Employee
from models.leave_type import LeaveType

from schemas.leave_type import (
    LeaveTypeCreate,
    LeaveTypeUpdate,
    LeaveTypeResponse
)

router = APIRouter(
    prefix="/leave-types",
    tags=["Leave Types"]
)


# 1. POST: Create a new leave type
# Permission: Admin and HR Manager
@router.post(
    "/",
    response_model=LeaveTypeResponse,
    status_code=status.HTTP_201_CREATED
)
def create_leave_type(
    leave_type_data: LeaveTypeCreate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    existing_leave_type = db.scalar(
        select(LeaveType).where(
            LeaveType.leave_name == leave_type_data.leave_name
        )
    )

    if existing_leave_type:
        raise HTTPException(
            status_code=409,
            detail="Leave type already exists"
        )

    new_leave_type = LeaveType(**leave_type_data.model_dump())

    try:
        db.add(new_leave_type)
        db.commit()
        db.refresh(new_leave_type)
        return new_leave_type

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to create leave type"
        )


# 2. GET: Retrieve all leave types
# Permission: All authenticated users are not required
@router.get("/", response_model=list[LeaveTypeResponse])
def get_leave_types(
    db: Session = Depends(get_db)
):
    leave_types = db.scalars(
        select(LeaveType).order_by(LeaveType.leave_type_id)
    ).all()

    return leave_types


# 3. GET: Retrieve one leave type by ID
# Permission: All authenticated users are not required
@router.get("/{leave_type_id}", response_model=LeaveTypeResponse)
def get_leave_type(
    leave_type_id: int,
    db: Session = Depends(get_db)
):
    leave_type = db.get(LeaveType, leave_type_id)

    if leave_type is None:
        raise HTTPException(
            status_code=404,
            detail="Leave type not found"
        )

    return leave_type


# 4. PUT: Update an existing leave type
# Permission: Admin and HR Manager
@router.put(
    "/{leave_type_id}",
    response_model=LeaveTypeResponse
)
def update_leave_type(
    leave_type_id: int,
    leave_type_data: LeaveTypeUpdate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    leave_type = db.get(LeaveType, leave_type_id)

    if leave_type is None:
        raise HTTPException(
            status_code=404,
            detail="Leave type not found"
        )

    update_data = leave_type_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(leave_type, field, value)

    try:
        db.commit()
        db.refresh(leave_type)
        return leave_type

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to update leave type"
        )


# 5. DELETE: Delete a leave type
# Permission: Admin and HR Manager
@router.delete("/{leave_type_id}")
def delete_leave_type(
    leave_type_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    leave_type = db.get(LeaveType, leave_type_id)

    if leave_type is None:
        raise HTTPException(
            status_code=404,
            detail="Leave type not found"
        )

    try:
        db.delete(leave_type)
        db.commit()

        return {
            "message": "Leave type deleted successfully"
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete this leave type because it is being used by leave requests or leave balances."
        )
