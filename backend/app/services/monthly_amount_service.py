from typing import List
from sqlalchemy.orm import Session
from app.models.models import MonthlyAmount, Chit
from app.schemas.schemas import BulkMonthlyAmountCreate, MonthlyAmountResponse

def save_monthly_amounts(db: Session, data: BulkMonthlyAmountCreate) -> List[MonthlyAmountResponse]:
    month_clean = data.month.strip()
    responses = []
    
    for item in data.amounts:
        # Check if amount already exists for this month and chit
        existing = db.query(MonthlyAmount).filter(
            MonthlyAmount.month == month_clean,
            MonthlyAmount.chit_id == item.chit_id
        ).first()

        if existing:
            existing.amount = int(item.amount)
            db.commit()
            db.refresh(existing)
            responses.append(existing)
        else:
            new_amount = MonthlyAmount(
                month=month_clean,
                chit_id=item.chit_id,
                amount=int(item.amount)
            )
            db.add(new_amount)
            db.commit()
            db.refresh(new_amount)
            responses.append(new_amount)

    return responses

def get_monthly_amounts_by_month(db: Session, month: str) -> List[dict]:
    month_clean = month.strip()
    amounts = db.query(MonthlyAmount).filter(MonthlyAmount.month == month_clean).all()
    
    result = []
    for a in amounts:
        result.append({
            "id": a.id,
            "month": a.month,
            "chit_id": a.chit_id,
            "amount": a.amount,
            "chit_name": a.chit.name if a.chit else ""
        })
    return result
