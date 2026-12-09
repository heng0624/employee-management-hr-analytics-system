
from sqlalchemy import inspect

from database import engine
from models import (
    Department,
    Employee,
    Attendance,
    LeaveType,
    LeaveRequest,
    LeaveBalance,
    AuditLog
)

models = [
    Department,
    Employee,
    Attendance,
    LeaveType,
    LeaveRequest,
    LeaveBalance,
    AuditLog
]

inspector = inspect(engine)

print("\nChecking PostgreSQL tables...\n")

for model in models:
    table_name = model.__tablename__

    if inspector.has_table(table_name):
        print(f"[OK] {table_name} exists in PostgreSQL")
    else:
        print(f"[ERROR] {table_name} does not exist")

print("\nDatabase model check completed.")
