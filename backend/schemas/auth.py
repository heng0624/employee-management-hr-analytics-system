
from pydantic import BaseModel, EmailStr, ConfigDict


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class UserResponse(BaseModel):
    employee_id: int
    employee_name: str
    email: EmailStr
    role: str
    department_id: int
    job_title: str | None
    employment_status: str

    model_config = ConfigDict(from_attributes=True)
