
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from database import get_db
from models.employee import Employee
from schemas.auth import TokenResponse, UserResponse
from auth import (
    verify_password,
    create_access_token,
    get_current_user
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# Login
@router.post("/login", response_model=TokenResponse)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):

    # OAuth2 form uses username; we use email as the username
    employee = (
        db.query(Employee)
        .filter(Employee.email == form_data.username)
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if not verify_password(
        form_data.password,
        employee.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if employee.employment_status != "Active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your employee account is inactive"
        )

    access_token = create_access_token(
        data={
            "sub": str(employee.employee_id),
            "email": employee.email,
            "role": employee.role
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# Get logged-in user's information
@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: Employee = Depends(get_current_user)
):
    return current_user
