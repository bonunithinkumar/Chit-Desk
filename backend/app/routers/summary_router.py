from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.schemas import MemberSummaryResponse, DashboardSummaryResponse
from app.services import calculation_service

router = APIRouter(prefix="/api/summary", tags=["Calculations & Dashboard Summary"])

@router.get("/dashboard", response_model=DashboardSummaryResponse)
def get_dashboard(month: str = Query("July 2026"), db: Session = Depends(get_db)):
    return calculation_service.get_dashboard_summary(db, month)

@router.get("/{month}", response_model=List[MemberSummaryResponse])
def get_monthly_summary(month: str, db: Session = Depends(get_db)):
    return calculation_service.calculate_monthly_summary(db, month)
