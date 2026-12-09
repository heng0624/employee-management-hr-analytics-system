
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from auth import allow_hr, get_current_user
from database import get_db

from models.employee import Employee
from models.leave_request import LeaveRequest
from models.leave_balance import LeaveBalance

from schemas.leave_request import (
    LeaveRequestCreate,
    LeaveRequestUpdate,
    LeaveRequestDecision,
    LeaveRequestResponse
)

from services.audit_service import create_audit_log


router = APIRouter(
    prefix="/leave-requests",
    tags=["Leave Requests"]
)

# LEAVE REQUEST VALIDATION
def validate_leave_request(
    start_date,
    end_date,
    total_days
):
    if end_date < start_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be earlier than start date."
        )

    if total_days <= 0:
        raise HTTPException(
            status_code=400,
            detail="Total leave days must be greater than zero."
        )

    if start_date.year != end_date.year:
        raise HTTPException(
            status_code=400,
            detail="Leave requests spanning multiple calendar years are not supported."
        )

# AUTOMATIC LEAVE BALANCE DEDUCTION / RESTORATION
def update_leave_balance(
    db: Session,
    leave_request: LeaveRequest,
    action: str
):
    """
    deduct  = Deduct approved leave days
    restore = Return previously deducted leave days
    """

    # Only support leave requests within one calendar year
    if leave_request.start_date.year != leave_request.end_date.year:
        raise HTTPException(
            status_code=400,
            detail="Leave requests spanning multiple calendar years are not supported yet."
        )

    leave_year = leave_request.start_date.year

    # Find and lock the employee's leave balance
    balance = db.execute(
        select(LeaveBalance)
        .where(
            LeaveBalance.employee_id == leave_request.employee_id,
            LeaveBalance.leave_type_id == leave_request.leave_type_id,
            LeaveBalance.year == leave_year
        )
        .with_for_update()
    ).scalar_one_or_none()

    if balance is None:
        raise HTTPException(
            status_code=404,
            detail="Leave balance record not found."
        )

    if action == "deduct":

        if balance.remaining_days < leave_request.total_days:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Insufficient leave balance. "
                    f"Available: {balance.remaining_days} days, "
                    f"Requested: {leave_request.total_days} days."
                )
            )

        balance.used_days += leave_request.total_days

    elif action == "restore":

        if balance.used_days < leave_request.total_days:
            raise HTTPException(
                status_code=400,
                detail="Used leave balance is insufficient for restoration."
            )

        balance.used_days -= leave_request.total_days

    else:
        raise ValueError("Invalid leave balance action.")


# 1. CREATE LEAVE REQUEST
@router.post("/", response_model=LeaveRequestResponse, status_code=201)
def create_leave_request(
    leave_data: LeaveRequestCreate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user)
):
    validate_leave_request(
          leave_data.start_date,
          leave_data.end_date,
          leave_data.total_days
    )
    try:
        new_leave_request = LeaveRequest(
            employee_id=current_user.employee_id,
            leave_type_id=leave_data.leave_type_id,
            start_date=leave_data.start_date,
            end_date=leave_data.end_date,
            total_days=leave_data.total_days,
            reason=leave_data.reason,
            status="Pending"
        )

        db.add(new_leave_request)
        db.flush()

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="CREATE",
            entity_name="LeaveRequest",
            record_id=new_leave_request.leave_id,
            details={
                "leave_type_id": new_leave_request.leave_type_id,
                "start_date": new_leave_request.start_date.isoformat(),
                "end_date": new_leave_request.end_date.isoformat(),
                "total_days": float(new_leave_request.total_days),
                "status": "Pending"
            }
        )
        
        
        db.commit()
        db.refresh(new_leave_request)

        return new_leave_request

    except Exception:
        db.rollback()
        raise


# 2. GET ALL LEAVE REQUESTS
@router.get("/", response_model=list[LeaveRequestResponse])
def get_leave_requests(
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user)
):
    query = select(LeaveRequest)

    # Only Admin and HR Manager can view all leave requests
    if current_user.role not in ["Admin", "HR Manager"]:
        query = query.where(
            LeaveRequest.employee_id == current_user.employee_id
        )

    leave_requests = db.scalars(
        query.order_by(LeaveRequest.leave_id.desc())
    ).all()

    return leave_requests


# 3. GET LEAVE REQUEST BY ID
@router.get("/{leave_id}", response_model=LeaveRequestResponse)
def get_leave_request(
    leave_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user)
):
    leave_request = db.get(LeaveRequest, leave_id)

    if leave_request is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found."
        )

    # Only Admin and HR Manager can view other employees' requests
    if (
        current_user.role not in ["Admin", "HR Manager"]
        and leave_request.employee_id != current_user.employee_id
    ):
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to view this leave request."
        )

    return leave_request


# 4. UPDATE PENDING LEAVE REQUEST
# 4. UPDATE PENDING LEAVE REQUEST
@router.put("/{leave_id}", response_model=LeaveRequestResponse)
def update_leave_request(
    leave_id: int,
    request_data: LeaveRequestUpdate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user)
):
    leave_request = db.get(LeaveRequest, leave_id)

    if leave_request is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found."
        )

    # Employees can only update their own requests
    if (
        current_user.role == "Employee"
        and leave_request.employee_id != current_user.employee_id
    ):
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to update this leave request."
        )

    if leave_request.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending leave requests can be updated."
        )

    update_data = request_data.model_dump(exclude_unset=True)

    # Determine the final values after applying the update
    new_start_date = update_data.get(
        "start_date",
        leave_request.start_date
    )

    new_end_date = update_data.get(
        "end_date",
        leave_request.end_date
    )

    new_total_days = update_data.get(
        "total_days",
        leave_request.total_days
    )

    # Validate the updated request
    validate_leave_request(
        new_start_date,
        new_end_date,
        new_total_days
    )

    # Prevent changing ownership or approval information
    forbidden_fields = {
        "employee_id",
        "approved_by",
        "status",
        "approved_at",
        "rejection_reason"
    }

    if forbidden_fields.intersection(update_data):
        raise HTTPException(
            status_code=400,
            detail="You cannot modify ownership or approval fields."
        )

    try:
        for field, value in update_data.items():
            setattr(leave_request, field, value)

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="UPDATE",
            entity_name="LeaveRequest",
            record_id=leave_request.leave_id,
            details={
                "updated_fields": list(update_data.keys())
            }
        )

        db.commit()
        db.refresh(leave_request)

        return leave_request

    except Exception:
        db.rollback()
        raise


# 5. APPROVE OR REJECT LEAVE REQUEST
@router.put("/{leave_id}/decision", response_model=LeaveRequestResponse)
def decide_leave_request(
    leave_id: int,
    decision: LeaveRequestDecision,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    try:
        leave_request = db.execute(
            select(LeaveRequest)
            .where(LeaveRequest.leave_id == leave_id)
            .with_for_update()
        ).scalar_one_or_none()

        if leave_request is None:
            raise HTTPException(
                status_code=404,
                detail="Leave request not found."
            )

        if leave_request.status != "Pending":
            raise HTTPException(
                status_code=400,
                detail="Only pending leave requests can be processed."
            )

        if decision.status not in ["Approved", "Rejected"]:
            raise HTTPException(
                status_code=400,
                detail="Decision must be Approved or Rejected."
            )

        if decision.status == "Approved":

            update_leave_balance(
                db,
                leave_request,
                "deduct"
            )

            leave_request.status = "Approved"
            leave_request.approved_by = current_user.employee_id
            leave_request.approved_at = datetime.now(timezone.utc)

        else:

            leave_request.status = "Rejected"
            leave_request.approved_by = current_user.employee_id
            leave_request.rejection_reason = decision.rejection_reason

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action=decision.status.upper(),
            entity_name="LeaveRequest",
            record_id=leave_request.leave_id,
            details={
                "employee_id": leave_request.employee_id,
                "leave_type_id": leave_request.leave_type_id,
                "total_days": float(leave_request.total_days),
                "rejection_reason": decision.rejection_reason
                if decision.status == "Rejected" else None
            }
        )

        db.commit()
        db.refresh(leave_request)

        return leave_request

    except Exception:
        db.rollback()
        raise


# 6. CANCEL LEAVE REQUEST
@router.delete("/{leave_id}")
def cancel_leave_request(
    leave_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user)
):
    try:
        leave_request = db.execute(
            select(LeaveRequest)
            .where(LeaveRequest.leave_id == leave_id)
            .with_for_update()
        ).scalar_one_or_none()

        if leave_request is None:
            raise HTTPException(
                status_code=404,
                detail="Leave request not found."
            )

        # Employees can only cancel their own requests
        if (
            current_user.role == "Employee"
            and leave_request.employee_id != current_user.employee_id
        ):
            raise HTTPException(
                status_code=403,
                detail="You cannot cancel another employee's leave request."
            )

        if leave_request.status not in ["Pending", "Approved"]:
            raise HTTPException(
                status_code=400,
                detail="Only pending or approved leave requests can be cancelled."
            )

        previous_status = leave_request.status

        # Restore balance if already approved
        if previous_status == "Approved":

            update_leave_balance(
                db,
                leave_request,
                "restore"
            )

        leave_request.status = "Cancelled"

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="CANCEL",
            entity_name="LeaveRequest",
            record_id=leave_request.leave_id,
            details={
                "previous_status": previous_status,
                "new_status": "Cancelled",
                "employee_id": leave_request.employee_id,
                "total_days": float(leave_request.total_days)
            }
        )

        db.commit()

        return {
            "message": "Leave request cancelled successfully.",
            "leave_id": leave_request.leave_id,
            "status": leave_request.status
        }

    except Exception:
        db.rollback()
        raise
