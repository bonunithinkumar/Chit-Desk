from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.schemas import (
    ChitCreate, ChitUpdate, ChitResponse, ChitDetailResponse, AssignMembersRequest
)
from app.services import chit_service

router = APIRouter(prefix="/api/chits", tags=["Chit Groups"])

@router.get("", response_model=List[ChitDetailResponse])
def list_chits(active_only: bool = Query(False), db: Session = Depends(get_db)):
    return chit_service.get_all_chits(db, active_only=active_only)

@router.post("", response_model=ChitDetailResponse, status_code=status.HTTP_201_CREATED)
def create_chit(chit_in: ChitCreate, db: Session = Depends(get_db)):
    return chit_service.create_chit(db, chit_in)

@router.get("/{chit_id}", response_model=ChitDetailResponse)
def get_chit(chit_id: int, db: Session = Depends(get_db)):
    chit = chit_service.get_chit_by_id(db, chit_id)
    if not chit:
        raise HTTPException(status_code=404, detail="Chit group not found")
    return {
        "id": chit.id,
        "name": chit.name,
        "active": chit.active,
        "member_count": len(chit.members),
        "member_ids": [m.id for m in chit.members],
        "members": [{"id": m.id, "name": m.name, "phone": m.phone} for m in chit.members]
    }

@router.put("/{chit_id}", response_model=ChitDetailResponse)
def update_chit(chit_id: int, chit_in: ChitUpdate, db: Session = Depends(get_db)):
    updated = chit_service.update_chit(db, chit_id, chit_in)
    if not updated:
        raise HTTPException(status_code=404, detail="Chit group not found")
    return updated

@router.put("/{chit_id}/assign-members", response_model=ChitDetailResponse)
def assign_members(chit_id: int, payload: AssignMembersRequest, db: Session = Depends(get_db)):
    updated = chit_service.assign_members_to_chit(db, chit_id, payload.member_ids)
    if not updated:
        raise HTTPException(status_code=404, detail="Chit group not found")
    return updated

@router.patch("/{chit_id}/toggle-active", response_model=ChitResponse)
def toggle_active(chit_id: int, active: bool = Query(...), db: Session = Depends(get_db)):
    updated = chit_service.toggle_chit_active_status(db, chit_id, active)
    if not updated:
        raise HTTPException(status_code=404, detail="Chit group not found")
    return updated

@router.delete("/{chit_id}", status_code=status.HTTP_200_OK)
def deactivate_chit(chit_id: int, db: Session = Depends(get_db)):
    # Soft deletion rule: Mark chit as inactive, never hard delete completed chits
    updated = chit_service.toggle_chit_active_status(db, chit_id, active=False)
    if not updated:
        raise HTTPException(status_code=404, detail="Chit group not found")
    return {"message": "Chit group marked inactive", "chit": updated}
