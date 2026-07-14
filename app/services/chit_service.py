from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.models import Chit, Member
from app.schemas.schemas import ChitCreate, ChitUpdate

def get_all_chits(db: Session, active_only: bool = False) -> List[dict]:
    query = db.query(Chit)
    if active_only:
        query = query.filter(Chit.active == True)
    chits = query.order_by(Chit.name.asc()).all()
    
    result = []
    for c in chits:
        result.append({
            "id": c.id,
            "name": c.name,
            "active": c.active,
            "member_count": len(c.members),
            "member_ids": [m.id for m in c.members],
            "members": [{"id": m.id, "name": m.name, "phone": m.phone} for m in c.members]
        })
    return result

def get_chit_by_id(db: Session, chit_id: int) -> Optional[Chit]:
    return db.query(Chit).filter(Chit.id == chit_id).first()

def create_chit(db: Session, chit_in: ChitCreate) -> dict:
    chit = Chit(name=chit_in.name.strip(), active=chit_in.active)
    
    if chit_in.member_ids:
        members = db.query(Member).filter(Member.id.in_(chit_in.member_ids)).all()
        chit.members = members

    db.add(chit)
    db.commit()
    db.refresh(chit)
    
    return {
        "id": chit.id,
        "name": chit.name,
        "active": chit.active,
        "member_count": len(chit.members),
        "member_ids": [m.id for m in chit.members],
        "members": [{"id": m.id, "name": m.name, "phone": m.phone} for m in chit.members]
    }

def update_chit(db: Session, chit_id: int, chit_in: ChitUpdate) -> Optional[dict]:
    chit = get_chit_by_id(db, chit_id)
    if not chit:
        return None

    if chit_in.name is not None:
        chit.name = chit_in.name.strip()
    if chit_in.active is not None:
        chit.active = chit_in.active
    if chit_in.member_ids is not None:
        members = db.query(Member).filter(Member.id.in_(chit_in.member_ids)).all()
        chit.members = members

    db.commit()
    db.refresh(chit)
    
    return {
        "id": chit.id,
        "name": chit.name,
        "active": chit.active,
        "member_count": len(chit.members),
        "member_ids": [m.id for m in chit.members],
        "members": [{"id": m.id, "name": m.name, "phone": m.phone} for m in chit.members]
    }

def assign_members_to_chit(db: Session, chit_id: int, member_ids: List[int]) -> Optional[dict]:
    chit = get_chit_by_id(db, chit_id)
    if not chit:
        return None
        
    members = db.query(Member).filter(Member.id.in_(member_ids)).all()
    chit.members = members
    db.commit()
    db.refresh(chit)
    
    return {
        "id": chit.id,
        "name": chit.name,
        "active": chit.active,
        "member_count": len(chit.members),
        "member_ids": [m.id for m in chit.members],
        "members": [{"id": m.id, "name": m.name, "phone": m.phone} for m in chit.members]
    }

def toggle_chit_active_status(db: Session, chit_id: int, active: bool) -> Optional[dict]:
    chit = get_chit_by_id(db, chit_id)
    if not chit:
        return None
    chit.active = active
    db.commit()
    db.refresh(chit)
    return {
        "id": chit.id,
        "name": chit.name,
        "active": chit.active,
        "member_count": len(chit.members),
        "member_ids": [m.id for m in chit.members]
    }
