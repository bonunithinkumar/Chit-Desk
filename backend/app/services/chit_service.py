from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select, delete, insert
from app.models.models import Chit, Member, member_chits
from app.schemas.schemas import ChitCreate, ChitUpdate, MemberShareItem

def _format_chit_response(db: Session, chit: Chit) -> dict:
    # get shares for this chit
    shares_stmt = select(member_chits).where(member_chits.c.chit_id == chit.id)
    shares = db.execute(shares_stmt).mappings().all()
    share_map = {row["member_id"]: row["share_count"] for row in shares}
    
    member_shares_list = []
    members_list = []
    
    for m in chit.members:
        sc = share_map.get(m.id, 1)
        member_shares_list.append({"member_id": m.id, "share_count": sc})
        members_list.append({"id": m.id, "name": m.name, "phone": m.phone})
        
    return {
        "id": chit.id,
        "name": chit.name,
        "active": chit.active,
        "member_count": len(chit.members),
        "member_shares": member_shares_list,
        "member_ids": [m.id for m in chit.members],
        "members": members_list
    }

def get_all_chits(db: Session, active_only: bool = False) -> List[dict]:
    query = db.query(Chit)
    if active_only:
        query = query.filter(Chit.active == True)
    chits = query.order_by(Chit.name.asc()).all()
    
    result = []
    for c in chits:
        result.append(_format_chit_response(db, c))
    return result

def get_chit_by_id(db: Session, chit_id: int) -> Optional[Chit]:
    return db.query(Chit).filter(Chit.id == chit_id).first()

def _update_chit_members(db: Session, chit: Chit, member_shares: List[MemberShareItem]):
    # Delete existing associations
    db.execute(delete(member_chits).where(member_chits.c.chit_id == chit.id))
    
    # Manually populate new associations if any
    if member_shares:
        values = []
        for ms in member_shares:
            values.append({
                "chit_id": chit.id,
                "member_id": ms.member_id,
                "share_count": ms.share_count
            })
        db.execute(insert(member_chits).values(values))

def create_chit(db: Session, chit_in: ChitCreate) -> dict:
    chit = Chit(name=chit_in.name.strip(), active=chit_in.active)
    db.add(chit)
    db.commit()
    db.refresh(chit)
    
    if chit_in.member_shares is not None:
        _update_chit_members(db, chit, chit_in.member_shares)
        db.commit()
        db.refresh(chit)
    
    return _format_chit_response(db, chit)

def update_chit(db: Session, chit_id: int, chit_in: ChitUpdate) -> Optional[dict]:
    chit = get_chit_by_id(db, chit_id)
    if not chit:
        return None

    if chit_in.name is not None:
        chit.name = chit_in.name.strip()
    if chit_in.active is not None:
        chit.active = chit_in.active
        
    if chit_in.member_shares is not None:
        _update_chit_members(db, chit, chit_in.member_shares)

    db.commit()
    db.refresh(chit)
    return _format_chit_response(db, chit)

def assign_members_to_chit(db: Session, chit_id: int, member_shares: List[MemberShareItem]) -> Optional[dict]:
    chit = get_chit_by_id(db, chit_id)
    if not chit:
        return None
        
    _update_chit_members(db, chit, member_shares)
    db.commit()
    db.refresh(chit)
    return _format_chit_response(db, chit)

def toggle_chit_active_status(db: Session, chit_id: int, active: bool) -> Optional[dict]:
    chit = get_chit_by_id(db, chit_id)
    if not chit:
        return None
    chit.active = active
    db.commit()
    db.refresh(chit)
    return _format_chit_response(db, chit)

def delete_chit(db: Session, chit_id: int) -> bool:
    chit = get_chit_by_id(db, chit_id)
    if not chit:
        return False
    # Remove associations from member_chits
    db.execute(delete(member_chits).where(member_chits.c.chit_id == chit.id))
    # Cascade deletes monthly_amounts
    db.delete(chit)
    db.commit()
    return True
