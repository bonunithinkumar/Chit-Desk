from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.schemas import GeneratedMessageResponse
from app.services import message_service

router = APIRouter(prefix="/api/messages", tags=["Messages"])

@router.get("/{month}", response_model=List[GeneratedMessageResponse])
def get_messages_for_month(month: str, db: Session = Depends(get_db)):
    return message_service.generate_monthly_messages(db, month)
