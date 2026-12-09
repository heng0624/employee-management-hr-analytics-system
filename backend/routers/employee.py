
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from pwdlib import PasswordHash

from auth import allow_admin, allow_hr, get_current_user
from database import get_db

from models.employee import Employee
from models.leave_type import LeaveType
from models.leave_balance import LeaveBalance

from schemas.employee import (
    EmployeeCreate,
    EmployeeUpdate,
    EmployeeResponse,
    EmployeeProfileResponse,
    EmployeeProfileUpdate,
    PasswordChange
)

from services.audit_service import create_audit_log


router = APIRouter(
    prefix="/employees",
    tags=["Employees"]
)

password_hash = PasswordHash.recommended()


# CREATE EMPLOYEE
@router.post(
    "/",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED
)
def create_employee(
    employee_data: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    existing_employee = db.scalar(
        select(Employee).where(
            Employee.email == employee_data.email
        )
    )

    if existing_employee:
        raise HTTPException(
            status_code=400,
            detail="Email address already exists"
        )

    hashed_password = password_hash.hash(
        employee_data.password
    )

    employee_values = employee_data.model_dump(
        exclude={"password"}
    )

    new_employee = Employee(
        **employee_values,
        password_hash=hashed_password
    )

    try:
        db.add(new_employee)
        db.flush()

        # Automatically create leave balances
        leave_types = db.scalars(
            select(LeaveType)
        ).all()

        current_year = date.today().year

        for leave_type in leave_types:
            new_balance = LeaveBalance(
                employee_id=new_employee.employee_id,
                leave_type_id=leave_type.leave_type_id,
                year=current_year,
                entitled_days=leave_type.default_entitled_days,
                used_days=0
            )

            db.add(new_balance)

        # Audit log
        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="CREATE",
            entity_name="Employee",
            record_id=new_employee.employee_id,
            details={
                "employee_name": new_employee.employee_name,
                "email": new_employee.email,
                "role": new_employee.role
            }
        )

        db.commit()
        db.refresh(new_employee)

        return new_employee

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail=(
                "Unable to create employee or leave balances. "
                "Check the department, email and employee information."
            )
        )

    except Exception:
        db.rollback()
        raise


# GET ALL EMPLOYEES
@router.get("/", response_model=list[EmployeeResponse])
def get_employees(
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    employees = db.scalars(
        select(Employee).order_by(Employee.employee_id)
    ).all()

    return employees


# ==========================================
# GET MY PROFILE
# ==========================================
@router.get("/me", response_model=EmployeeProfileResponse)
def get_my_profile(
    current_user: Employee = Depends(get_current_user)
):
    return current_user


# ==========================================
# UPDATE MY PROFILE
# ==========================================
@router.put("/me/profile", response_model=EmployeeProfileResponse)
def update_my_profile(
    profile_data: EmployeeProfileUpdate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user)
):
    update_data = profile_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No profile information provided"
        )

    try:
        for field, value in update_data.items():
            setattr(current_user, field, value)

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="UPDATE",
            entity_name="Employee Profile",
            record_id=current_user.employee_id,
            details={
                "updated_fields": list(update_data.keys())
            }
        )

        db.commit()
        db.refresh(current_user)

        return current_user

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Unable to update profile"
        )

    except Exception:
        db.rollback()
        raise


# ==========================================
# CHANGE MY PASSWORD
# ==========================================
@router.put("/me/change-password")
def change_my_password(
    password_data: PasswordChange,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user)
):
    # Verify current password
    if not password_hash.verify(
        password_data.current_password,
        current_user.password_hash
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    # Validate new password
    if len(password_data.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least 8 characters"
        )

    if password_data.current_password == password_data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from current password"
        )

    try:
        current_user.password_hash = password_hash.hash(
            password_data.new_password
        )

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="CHANGE_PASSWORD",
            entity_name="Employee",
            record_id=current_user.employee_id,
            details={
                "message": "Employee changed their password"
            }
        )

        db.commit()

        return {
            "message": "Password changed successfully"
        }

    except Exception:
        db.rollback()
        raise

# GET EMPLOYEE BY ID
@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    employee = db.get(Employee, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return employee


# UPDATE EMPLOYEE
@router.put("/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    employee_id: int,
    employee_data: EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_hr)
):
    employee = db.get(Employee, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    update_data = employee_data.model_dump(
        exclude_unset=True
    )

    try:
        for field, value in update_data.items():
            setattr(employee, field, value)

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="UPDATE",
            entity_name="Employee",
            record_id=employee.employee_id,
            details={
                "updated_fields": list(update_data.keys())
            }
        )

        db.commit()
        db.refresh(employee)

        return employee

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail=(
                "Unable to update employee. "
                "Check the email, department and other information."
            )
        )

    except Exception:
        db.rollback()
        raise


# DEACTIVATE EMPLOYEE
@router.delete("/{employee_id}")
def deactivate_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(allow_admin)
):
    employee = db.get(Employee, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    if employee.employment_status == "Inactive":
        raise HTTPException(
            status_code=400,
            detail="Employee is already inactive"
        )

    try:
        employee.employment_status = "Inactive"

        create_audit_log(
            db=db,
            employee_id=current_user.employee_id,
            action="DEACTIVATE",
            entity_name="Employee",
            record_id=employee.employee_id,
            details={
                "employee_name": employee.employee_name,
                "previous_status": "Active",
                "new_status": "Inactive"
            }
        )

        db.commit()

        return {
            "message": "Employee deactivated successfully"
        }

    except Exception:
        db.rollback()
        raise
