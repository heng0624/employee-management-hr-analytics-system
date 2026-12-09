
from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from services import dashboard_service

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard & HR Analytics"]
)


@router.get("/overview")
def dashboard_summary(db: Session = Depends(get_db)):
    return dashboard_service.get_dashboard_summary(db)


@router.get("/department")
def department_headcount(db: Session = Depends(get_db)):
    return dashboard_service.get_department_headcount(db)


@router.get("/attendance")
def attendance_trends(db: Session = Depends(get_db)):
    return dashboard_service.get_attendance(db)


@router.get("/leave")
def leave_statistics(db: Session = Depends(get_db)):
    return dashboard_service.get_leave_statistics(db)


@router.get("/employment-status")
def employment_status(db: Session = Depends(get_db)):
    return dashboard_service.get_employment_status(db)


@router.get("/leave-utilisation")
def leave_utilisation(
    year: int = Query(default_factory=lambda: date.today().year, ge=2000, le=2100),
    db: Session = Depends(get_db)
):
    return dashboard_service.get_leave_utilisation(db, year)
