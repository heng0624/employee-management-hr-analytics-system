
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from contextlib import asynccontextmanager

from database import engine, Base

# Import all models so SQLAlchemy registers their tables
from models.department import Department
from models.employee import Employee
from models.attendance import Attendance
from models.leave_type import LeaveType
from models.leave_request import LeaveRequest
from models.leave_balance import LeaveBalance
from models.audit_log import AuditLog

# Import routers
from routers.department import router as department_router
from routers.employee import router as employee_router
from routers.leave_type import router as leave_type_router
from routers.attendance import router as attendance_router
from routers.leave_request import router as leave_request_router
from routers.leave_balance import router as leave_balance_router
from routers.audit_log import router as audit_log_router
from routers.dashboard import router as dashboard_router
from routers.auth import router as auth_router

app = FastAPI(
    title="Employee Management & HR Analytics System"
)

# Create missing database tables
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(lifespan=lifespan)


# Allow requests from Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://192.168.0.7:3000",
        "http://192.168.0.194:3000",
        "https://employee-hr-system.vercel.app",

    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(department_router)
app.include_router(employee_router)
app.include_router(leave_type_router)
app.include_router(attendance_router)
app.include_router(leave_request_router)
app.include_router(leave_balance_router)
app.include_router(audit_log_router)
app.include_router(dashboard_router)
app.include_router(auth_router)


@app.get("/")
def home():
    return {
        "message": "Employee HR System API is running"
    }


@app.get("/test-db")
def test_database():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("SELECT version();")
            )

            version = result.scalar()

        return {
            "status": "Connected successfully",
            "database_version": version
        }

    except Exception as error:
        return {
            "status": "Connection failed",
            "error": str(error)
        }
