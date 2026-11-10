from typing import List
from sqlalchemy.orm import Session
from app.models.models import Member, Chit, MonthlyAmount
from app.schemas.schemas import MemberSummaryResponse, ChitBreakdownItem, DashboardSummaryResponse

def calculate_monthly_summary(db: Session, month: str) -> List[MemberSummaryResponse]:
    month_clean = month.strip()
    
    # 1. Get all monthly amount entries for this month where amount > 0
    monthly_amounts = db.query(MonthlyAmount).filter(
        MonthlyAmount.month == month_clean,
        MonthlyAmount.amount > 0
    ).all()

    chit_amount_map = {ma.chit_id: ma.amount for ma in monthly_amounts}

    if not chit_amount_map:
        return []

    # Get share counts map
    from sqlalchemy import select
    from app.models.models import member_chits
    shares = db.execute(select(member_chits)).mappings().all()
    share_map = {(row["member_id"], row["chit_id"]): row["share_count"] for row in shares}

    # 2. Get all members with their chits
    members = db.query(Member).order_by(Member.name.asc()).all()

    summary_list: List[MemberSummaryResponse] = []

    for member in members:
        breakdown: List[ChitBreakdownItem] = []
        total = 0

        for chit in member.chits:
            if chit.id in chit_amount_map:
                base_amt = chit_amount_map[chit.id]
                sc = share_map.get((member.id, chit.id), 1)
                total_amt = base_amt * sc
                
                breakdown.append(ChitBreakdownItem(
                    chit_id=chit.id,
                    chit_name=chit.name,
                    amount=total_amt,
                    share_count=sc
                ))
                total += total_amt

        # EXCLUDE members without any entered chit amount for the month
        if breakdown and total > 0:
            summary_list.append(MemberSummaryResponse(
                member_id=member.id,
                member_name=member.name,
                phone=member.phone,
                chits=breakdown,
                total_amount=total
            ))

    return summary_list


def get_dashboard_summary(db: Session, current_month: str) -> DashboardSummaryResponse:
    total_members = db.query(Member).count()
    active_chits = db.query(Chit).filter(Chit.active == True).count()

    monthly_summary = calculate_monthly_summary(db, current_month)
    messages_ready = len(monthly_summary)
    has_entered = db.query(MonthlyAmount).filter(MonthlyAmount.month == current_month.strip()).count() > 0

    return DashboardSummaryResponse(
        total_members=total_members,
        active_chits=active_chits,
        current_month=current_month.strip(),
        messages_ready=messages_ready,
        has_entered_amounts=has_entered
    )
