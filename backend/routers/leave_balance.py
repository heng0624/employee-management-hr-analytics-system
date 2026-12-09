
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from database import get_db
from auth import allow_hr

from models.employee import Employee
from models.leave_balance import LeaveBalance

from schemas.leave_balance import (
    LeaveBalanceCreate,
    LeaveBalanceUpdate,
    LeaveBalanceResponse
)

from services.audit_service import create_audit_log


router = APIRouter(
    prefix="/leave-balances",
    tags=["Leave Balances"]
)


# 1. CREATE LEAVE BALANCE
@router.post(
    "/",
    response_model=LeaveBalanceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_leave_balance(
    balance_data: LeaveBalanceCreate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    existing_balance = db.scalar(
        select(LeaveBalance).where(
            LeaveBalance.employee_id == balance_data.employee_id,
            LeaveBalance.leave_type_id == balance_data.leave_type_id,
            LeaveBalance.year == balance_data.year
        )
    )

    if existing_balance:
        raise HTTPException(
            status_code=409,
            detail="Leave balance already exists for this employee, leave type and year."
        )

    new_balance = LeaveBalance(
        **balance_data.model_dump()
    )

    try:
        db.add(new_balance)
        db.flush()

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="CREATE",
            entity_name="LeaveBalance",
            record_id=new_balance.leave_balance_id,
            details={
                "balance_employee_id": new_balance.employee_id,
                "leave_type_id": new_balance.leave_type_id,
                "year": new_balance.year,
                "entitled_days": float(new_balance.entitled_days),
                "used_days": float(new_balance.used_days)
            }
        )

        db.commit()
        db.refresh(new_balance)

        return new_balance

    except IntegrityError:
        db.rollback()

        # Handles duplicate creation caused by simultaneous requests
        raise HTTPException(
            status_code=409,
            detail="Leave balance already exists or the employee/leave type does not exist."
        )

    except Exception:
        db.rollback()
        raise


# 2. GET ALL LEAVE BALANCES
@router.get(
    "/",
    response_model=list[LeaveBalanceResponse]
)
def get_leave_balances(
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    balances = db.scalars(
        select(LeaveBalance).order_by(
            LeaveBalance.year.desc(),
            LeaveBalance.employee_id,
            LeaveBalance.leave_type_id
        )
    ).all()

    return balances


# 3. GET LEAVE BALANCE BY ID
@router.get(
    "/{leave_balance_id}",
    response_model=LeaveBalanceResponse
)
def get_leave_balance(
    leave_balance_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    balance = db.get(
        LeaveBalance,
        leave_balance_id
    )

    if balance is None:
        raise HTTPException(
            status_code=404,
            detail="Leave balance not found."
        )

    return balance


# 4. UPDATE LEAVE ENTITLEMENT
@router.put(
    "/{leave_balance_id}",
    response_model=LeaveBalanceResponse
)
def update_leave_balance(
    leave_balance_id: int,
    balance_data: LeaveBalanceUpdate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    balance = db.get(
        LeaveBalance,
        leave_balance_id
    )

    if balance is None:
        raise HTTPException(
            status_code=404,
            detail="Leave balance not found."
        )

    if balance_data.entitled_days < balance.used_days:
        raise HTTPException(
            status_code=400,
            detail="Entitled days cannot be less than used days."
        )

    try:
        previous_entitled_days = float(
            balance.entitled_days
        )

        balance.entitled_days = balance_data.entitled_days

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="UPDATE",
            entity_name="LeaveBalance",
            record_id=balance.leave_balance_id,
            details={
                "balance_employee_id": balance.employee_id,
                "leave_type_id": balance.leave_type_id,
                "year": balance.year,
                "previous_entitled_days": previous_entitled_days,
                "new_entitled_days": float(balance.entitled_days)
            }
        )

        db.commit()
        db.refresh(balance)

        return balance

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Unable to update leave balance."
        )

    except Exception:
        db.rollback()
        raise


# 5. DELETE LEAVE BALANCE
@router.delete("/{leave_balance_id}")
def delete_leave_balance(
    leave_balance_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    balance = db.get(
        LeaveBalance,
        leave_balance_id
    )

    if balance is None:
        raise HTTPException(
            status_code=404,
            detail="Leave balance not found."
        )

    # Prevent deletion if leave days have already been used
    if balance.used_days > 0:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete this leave balance because leave days have already been used."
        )

    try:
        balance_details = {
            "balance_employee_id": balance.employee_id,
            "leave_type_id": balance.leave_type_id,
            "year": balance.year,
            "entitled_days": float(balance.entitled_days),
            "used_days": float(balance.used_days)
        }

        balance_id_value = balance.leave_balance_id

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="DELETE",
            entity_name="LeaveBalance",
            record_id=balance_id_value,
            details=balance_details
        )

        db.delete(balance)
        db.commit()

        return {
            "message": "Leave balance deleted successfully."
        }

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Unable to delete leave balance."
        )

    except Exception:
        db.rollback()
        raise
