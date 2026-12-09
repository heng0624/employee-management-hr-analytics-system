from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, EmailStr


# Data required when creating an employee
class EmployeeCreate(BaseModel):
    department_id: int
    employee_name: str
    email: EmailStr
    password: str
    role: str
    job_title: str | None = None
    phone: str | None = None
    hire_date: date


# Data allowed when updating an employee
class EmployeeUpdate(BaseModel):
    department_id: int | None = None
    employee_name: str | None = None
    email: EmailStr | None = None
    role: str | None = None
    job_title: str | None = None
    phone: str | None = None
    hire_date: date | None = None
    employment_status: str | None = None


# Data returned to the frontend
class EmployeeResponse(BaseModel):
    employee_id: int
    department_id: int
    employee_name: str
    email: EmailStr
    role: str
    job_title: str | None
    phone: str | None
    hire_date: date
    employment_status: str
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


# Data returned for the logged-in employee's profile
class EmployeeProfileResponse(BaseModel):
    employee_id: int
    department_id: int
    employee_name: str
    email: EmailStr
    role: str
    job_title: str | None
    phone: str | None
    hire_date: date
    employment_status: str

    model_config = ConfigDict(from_attributes=True)


# Fields an employee is allowed to update personally
class EmployeeProfileUpdate(BaseModel):
    employee_name: str | None = None
    phone: str | None = None


# Data required when changing password
class PasswordChange(BaseModel):
    current_password: str
    new_password: str
