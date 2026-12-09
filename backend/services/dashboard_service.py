
from datetime import date
from sqlalchemy import func, case, extract
from sqlalchemy.orm import Session

from models.department import Department
from models.employee import Employee
from models.attendance import Attendance
from models.leave_type import LeaveType
from models.leave_request import LeaveRequest
from models.leave_balance import LeaveBalance


def get_dashboard_summary(db: Session):
    # Employee statistics
    total_employees = db.query(func.count(Employee.employee_id)).scalar() or 0

    active_employees = (
        db.query(func.count(Employee.employee_id))
        .filter(Employee.employment_status == "Active")
        .scalar()
        or 0
    )

    # Department statistics
    total_departments = (
        db.query(func.count(Department.department_id)).scalar() or 0
    )

    # Pending leave requests
    pending_leaves = (
        db.query(func.count(LeaveRequest.leave_id))
        .filter(LeaveRequest.status == "Pending")
        .scalar()
        or 0
    )

    # Attendance statistics
    attendance_counts = db.query(
        func.count(
            case((Attendance.status == "Present", 1))
        ).label("present"),
        func.count(
            case((Attendance.status == "Late", 1))
        ).label("late"),
        func.count(
            case((Attendance.status == "Absent", 1))
        ).label("absent")
    ).first()

    present = attendance_counts.present or 0
    late = attendance_counts.late or 0
    absent = attendance_counts.absent or 0

    attendance_total = present + late + absent

    attendance_rate = (
        round(((present + late) / attendance_total) * 100, 2)
        if attendance_total > 0
        else 0
    )

    return {
        "total_employees": total_employees,
        "active_employees": active_employees,
        "total_departments": total_departments,
        "pending_leave_requests": pending_leaves,
        "attendance_rate": attendance_rate
    }


def get_department_headcount(db: Session):
    results = (
        db.query(
            Department.department_id,
            Department.department_name,
            func.count(Employee.employee_id).label("employee_count")
        )
        .outerjoin(
            Employee,
            (Employee.department_id == Department.department_id)
            & (Employee.employment_status == "Active")
        )
        .group_by(
            Department.department_id,
            Department.department_name
        )
        .order_by(Department.department_name)
        .all()
    )

    return [
        {
            "department_id": row.department_id,
            "department_name": row.department_name,
            "employee_count": row.employee_count
        }
        for row in results
    ]




def get_attendance(db: Session):
    today = date.today()

    # Get the first day of the month, 11 months ago
    month_index = today.year * 12 + today.month - 1 - 11
    start_year = month_index // 12
    start_month = month_index % 12 + 1
    start_date = date(start_year, start_month, 1)

    # Extract year and month separately
    attendance_year = extract(
        "year", Attendance.attendance_date
    )

    attendance_month = extract(
        "month", Attendance.attendance_date
    )

    results = (
        db.query(
            attendance_year.label("year"),
            attendance_month.label("month"),

            func.count(
                case((Attendance.status == "Present", 1))
            ).label("present"),

            func.count(
                case((Attendance.status == "Late", 1))
            ).label("late"),

            func.count(
                case((Attendance.status == "Absent", 1))
            ).label("absent"),

            func.count(
                case((Attendance.status == "On Leave", 1))
            ).label("on_leave")
        )
        .filter(
            Attendance.attendance_date >= start_date
        )
        .group_by(
            attendance_year,
            attendance_month
        )
        .order_by(
            attendance_year,
            attendance_month
        )
        .all()
    )

    return [
        {
            "month": f"{int(row.year):04d}-{int(row.month):02d}",
            "present": row.present,
            "late": row.late,
            "absent": row.absent,
            "on_leave": row.on_leave
        }
        for row in results
    ]



def get_leave_statistics(db: Session):
    results = (
        db.query(
            LeaveRequest.status,
            func.count(LeaveRequest.leave_id).label("total")
        )
        .group_by(LeaveRequest.status)
        .order_by(LeaveRequest.status)
        .all()
    )

    return [
        {
            "status": row.status,
            "total": row.total
        }
        for row in results
    ]


def get_employment_status(db: Session):
    results = (
        db.query(
            Employee.employment_status,
            func.count(Employee.employee_id).label("total")
        )
        .group_by(Employee.employment_status)
        .order_by(Employee.employment_status)
        .all()
    )

    return [
        {
            "employment_status": row.employment_status,
            "total": row.total
        }
        for row in results
    ]


def get_leave_utilisation(db: Session, year: int):
    results = (
        db.query(
            LeaveType.leave_type_id,
            LeaveType.leave_name,
            func.coalesce(
                func.sum(LeaveBalance.entitled_days), 0
            ).label("entitled_days"),
            func.coalesce(
                func.sum(LeaveBalance.used_days), 0
            ).label("used_days"),
            func.coalesce(
                func.sum(LeaveBalance.remaining_days), 0
            ).label("remaining_days")
        )
        .outerjoin(
            LeaveBalance,
            (LeaveBalance.leave_type_id == LeaveType.leave_type_id)
            & (LeaveBalance.year == year)
        )
        .group_by(
            LeaveType.leave_type_id,
            LeaveType.leave_name
        )
        .order_by(LeaveType.leave_name)
        .all()
    )

    return [
        {
            "leave_type_id": row.leave_type_id,
            "leave_name": row.leave_name,
            "entitled_days": float(row.entitled_days),
            "used_days": float(row.used_days),
            "remaining_days": float(row.remaining_days)
        }
        for row in results
    ]
