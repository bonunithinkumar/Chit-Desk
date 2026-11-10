from typing import List
from sqlalchemy.orm import Session
from app.services.calculation_service import calculate_monthly_summary
from app.schemas.schemas import GeneratedMessageResponse
from app.utils.phone_utils import normalize_phone_number, generate_whatsapp_link

def generate_monthly_messages(db: Session, month: str) -> List[GeneratedMessageResponse]:
    month_clean = month.strip()
    summaries = calculate_monthly_summary(db, month_clean)

    messages = []
    for s in summaries:
        # Build bulleted chit lines
        chit_lines_list = []
        for c in s.chits:
            if c.share_count > 1:
                chit_lines_list.append(f"• {c.chit_name} x{c.share_count} - ₹{c.amount}")
            else:
                chit_lines_list.append(f"• {c.chit_name} - ₹{c.amount}")
                
        chit_lines = "\n".join(chit_lines_list)

        message_text = (
            f"Hello {s.member_name},\n"
            f"Your chit payment details for {month_clean}:\n"
            f"{chit_lines}\n"
            f"Total Amount: ₹{s.total_amount}\n"
            f"Thank you."
        )

        normalized_phone = normalize_phone_number(s.phone)
        wa_link = generate_whatsapp_link(s.phone, message_text)

        messages.append(GeneratedMessageResponse(
            member_id=s.member_id,
            member_name=s.member_name,
            phone=s.phone,
            normalized_phone=normalized_phone,
            message_text=message_text,
            whatsapp_link=wa_link,
            total_amount=s.total_amount,
            chits_breakdown=s.chits
        ))

    return messages
