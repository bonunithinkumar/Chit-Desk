from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.schemas import BulkMonthlyAmountCreate, MonthlyAmountResponse
from app.services import monthly_amount_service

router = APIRouter(prefix="/api/monthly-amounts", tags=["Monthly Amounts"])

@router.post("", response_model=List[MonthlyAmountResponse])
def save_amounts(data: BulkMonthlyAmountCreate, db: Session = Depends(get_db)):
    return monthly_amount_service.save_monthly_amounts(db, data)

@router.get("/{month}", response_model=List[dict])
def get_amounts_for_month(month: str, db: Session = Depends(get_db)):
    return monthly_amount_service.get_monthly_amounts_by_month(db, month)
