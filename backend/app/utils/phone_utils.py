import re
from urllib.parse import quote

def normalize_phone_number(phone: str) -> str:
    """
    Normalizes a phone number for WhatsApp link generation.
    Strips '+', spaces, dashes, brackets, and any non-digit characters.
    Country code must already be included in the original input or prefix.
    Example: '+91 98765-43210' -> '919876543210'
    """
    if not phone:
        return ""
    # Strip everything except digits
    digits_only = re.sub(r"\D", "", phone)
    return digits_only


def generate_whatsapp_link(phone: str, message: str) -> str:
    """
    Generates a pre-filled wa.me URL.
    Format: https://wa.me/<normalized_phone>?text=<encoded_message>
    """
    normalized = normalize_phone_number(phone)
    encoded_text = quote(message)
    if normalized:
        return f"https://wa.me/{normalized}?text={encoded_text}"
    return f"https://wa.me/?text={encoded_text}"
