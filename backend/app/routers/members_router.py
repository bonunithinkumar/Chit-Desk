from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.schemas import MemberCreate, MemberUpdate, MemberResponse, MemberDetailResponse
from app.services import member_service

router = APIRouter(prefix="/api/members", tags=["Members"])

@router.get("", response_model=List[MemberDetailResponse])
def list_members(db: Session = Depends(get_db)):
    return member_service.get_all_members(db)

@router.post("", response_model=MemberResponse, status_code=status.HTTP_201_CREATED)
def create_member(member_in: MemberCreate, db: Session = Depends(get_db)):
    return member_service.create_member(db, member_in)

@router.get("/{member_id}", response_model=MemberDetailResponse)
def get_member(member_id: int, db: Session = Depends(get_db)):
    member = member_service.get_member_by_id(db, member_id)
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return {
        "id": member.id,
        "name": member.name,
        "phone": member.phone,
        "chit_count": len(member.chits),
        "chit_ids": [c.id for c in member.chits]
    }

@router.put("/{member_id}", response_model=MemberResponse)
def update_member(member_id: int, member_in: MemberUpdate, db: Session = Depends(get_db)):
    updated = member_service.update_member(db, member_id, member_in)
    if not updated:
        raise HTTPException(status_code=404, detail="Member not found")
    return updated

@router.delete("/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_member(member_id: int, db: Session = Depends(get_db)):
    success = member_service.delete_member(db, member_id)
    if not success:
        raise HTTPException(status_code=404, detail="Member not found")
    return None
