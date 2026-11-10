from typing import List, Optional
from pydantic import BaseModel, Field, model_validator

# --- Member Schemas ---
class MemberBase(BaseModel):
    name: str = Field(..., min_length=1, description="Member's full name")
    phone: str = Field(..., min_length=1, description="Member's phone number")

class MemberCreate(MemberBase):
    pass

class MemberUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None

class MemberResponse(MemberBase):
    id: int
    chit_count: Optional[int] = 0

    class Config:
        from_attributes = True

class MemberDetailResponse(MemberResponse):
    chit_ids: List[int] = []

# --- Chit Schemas ---
class ChitBase(BaseModel):
    name: str = Field(..., min_length=1, description="Chit group name")
    active: bool = True

class MemberShareItem(BaseModel):
    member_id: int
    share_count: int = 1

class ChitCreate(ChitBase):
    member_shares: Optional[List[MemberShareItem]] = []
    member_ids: Optional[List[int]] = None

    @model_validator(mode="before")
    @classmethod
    def convert_member_ids(cls, data):
        if isinstance(data, dict):
            if "member_ids" in data and data["member_ids"] and not data.get("member_shares"):
                data["member_shares"] = [{"member_id": mid, "share_count": 1} for mid in data["member_ids"]]
        return data

class ChitUpdate(BaseModel):
    name: Optional[str] = None
    active: Optional[bool] = None
    member_shares: Optional[List[MemberShareItem]] = None
    member_ids: Optional[List[int]] = None

    @model_validator(mode="before")
    @classmethod
    def convert_member_ids(cls, data):
        if isinstance(data, dict):
            if "member_ids" in data and data["member_ids"] and not data.get("member_shares"):
                data["member_shares"] = [{"member_id": mid, "share_count": 1} for mid in data["member_ids"]]
        return data

class ChitResponse(ChitBase):
    id: int
    member_count: Optional[int] = 0

    class Config:
        from_attributes = True

class ChitDetailResponse(ChitResponse):
    member_shares: List[MemberShareItem] = []
    member_ids: List[int] = []
    members: List[MemberResponse] = []

class AssignMembersRequest(BaseModel):
    member_shares: Optional[List[MemberShareItem]] = []
    member_ids: Optional[List[int]] = None

    @model_validator(mode="before")
    @classmethod
    def convert_member_ids(cls, data):
        if isinstance(data, dict):
            if "member_ids" in data and data["member_ids"] and not data.get("member_shares"):
                data["member_shares"] = [{"member_id": mid, "share_count": 1} for mid in data["member_ids"]]
        return data

# --- Monthly Amount Schemas ---
class MonthlyAmountBase(BaseModel):
    month: str  # Format: "July 2026" or "2026-07"
    chit_id: int
    amount: int  # Integer rupees

class MonthlyAmountCreate(MonthlyAmountBase):
    pass

class BulkMonthlyAmountItem(BaseModel):
    chit_id: int
    amount: int

class BulkMonthlyAmountCreate(BaseModel):
    month: str
    amounts: List[BulkMonthlyAmountItem]

class MonthlyAmountResponse(MonthlyAmountBase):
    id: int

    class Config:
        from_attributes = True

# --- Calculation & Summary Schemas ---
class ChitBreakdownItem(BaseModel):
    chit_id: int
    chit_name: str
    amount: int
    share_count: int = 1

class MemberSummaryResponse(BaseModel):
    member_id: int
    member_name: str
    phone: str
    chits: List[ChitBreakdownItem]
    total_amount: int

class DashboardSummaryResponse(BaseModel):
    total_members: int
    active_chits: int
    current_month: str
    messages_ready: int
    has_entered_amounts: bool

# --- Message Generation Schemas ---
class GeneratedMessageResponse(BaseModel):
    member_id: int
    member_name: str
    phone: str
    normalized_phone: str
    message_text: str
    whatsapp_link: str
    total_amount: int
    chits_breakdown: List[ChitBreakdownItem]
