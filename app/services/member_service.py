from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.models import Member, member_chits
from app.schemas.schemas import MemberCreate, MemberUpdate, MemberDetailResponse

def get_all_members(db: Session) -> List[dict]:
    members = db.query(Member).order_by(Member.name.asc()).all()
    result = []
    for m in members:
        result.append({
            "id": m.id,
            "name": m.name,
            "phone": m.phone,
            "chit_count": len(m.chits),
            "chit_ids": [c.id for c in m.chits]
        })
    return result

def get_member_by_id(db: Session, member_id: int) -> Optional[Member]:
    return db.query(Member).filter(Member.id == member_id).first()

def create_member(db: Session, member_in: MemberCreate) -> Member:
    member = Member(name=member_in.name.strip(), phone=member_in.phone.strip())
    db.add(member)
    db.commit()
    db.refresh(member)
    return member

def update_member(db: Session, member_id: int, member_in: MemberUpdate) -> Optional[Member]:
    member = get_member_by_id(db, member_id)
    if not member:
        return None
    
    if member_in.name is not None:
        member.name = member_in.name.strip()
    if member_in.phone is not None:
        member.phone = member_in.phone.strip()
        
    db.commit()
    db.refresh(member)
    return member

def delete_member(db: Session, member_id: int) -> bool:
    member = get_member_by_id(db, member_id)
    if not member:
        return False
    db.delete(member)
    db.commit()
    return True
