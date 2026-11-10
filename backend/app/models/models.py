from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Table, UniqueConstraint
from sqlalchemy.orm import relationship
from app.database.connection import Base

# Association Table for MemberChits
member_chits = Table(
    "MemberChits",
    Base.metadata,
    Column("member_id", Integer, ForeignKey("Members.id", ondelete="CASCADE"), primary_key=True),
    Column("chit_id", Integer, ForeignKey("Chits.id", ondelete="CASCADE"), primary_key=True),
    Column("share_count", Integer, default=1, nullable=False),
)

class Member(Base):
    __tablename__ = "Members"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)

    chits = relationship("Chit", secondary=member_chits, back_populates="members")


class Chit(Base):
    __tablename__ = "Chits"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    active = Column(Boolean, default=True, nullable=False)

    members = relationship("Member", secondary=member_chits, back_populates="chits")
    monthly_amounts = relationship("MonthlyAmount", back_populates="chit", cascade="all, delete-orphan")


class MonthlyAmount(Base):
    __tablename__ = "MonthlyAmounts"
    __table_args__ = (
        UniqueConstraint("month", "chit_id", name="uq_month_chit"),
    )

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    month = Column(String, nullable=False, index=True)  # Format: "YYYY-MM" or "July 2026"
    chit_id = Column(Integer, ForeignKey("Chits.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Integer, nullable=False)  # Stored as integer (rupees)

    chit = relationship("Chit", back_populates="monthly_amounts")
