
from datetime import datetime
from pydantic import BaseModel, ConfigDict


# Data received when creating a department
class DepartmentCreate(BaseModel):
    department_name: str
    description: str | None = None


# Data received when updating a department
class DepartmentUpdate(BaseModel):
    department_name: str
    description: str | None = None


# Data returned by the API
class DepartmentResponse(BaseModel):
    department_id: int
    department_name: str
    description: str | None
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
