from sqlalchemy import Boolean, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from ..core.database import Base

class Partner(Base):
    __tablename__ = 'partners'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    organisation_name: Mapped[str] = mapped_column(String(180), nullable=False)
    email: Mapped[str] = mapped_column(String(180), unique=True, index=True)
    mobile: Mapped[str] = mapped_column(String(32), default='')
    partner_type: Mapped[str] = mapped_column(String(32), default='Company')
    commercial_model: Mapped[str] = mapped_column(String(48), default='Revenue sharing')
    revenue_share: Mapped[float] = mapped_column(Float, default=30)
    password: Mapped[str] = mapped_column(String(64), default='')
    created_at: Mapped[str] = mapped_column(String(32), default='')

class BankKYC(Base):
    __tablename__ = 'bank_kyc'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    partner_id: Mapped[int] = mapped_column(ForeignKey('partners.id'), index=True)
    beneficiary_name: Mapped[str] = mapped_column(String(180), default='')
    account_number: Mapped[str] = mapped_column(String(64), default='')
    ifsc: Mapped[str] = mapped_column(String(24), default='')
    pan: Mapped[str] = mapped_column(String(16), default='')
    gstin: Mapped[str] = mapped_column(String(20), default='')

class WhatsAppAlertNumber(Base):
    __tablename__ = 'whatsapp_alert_numbers'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    partner_id: Mapped[int] = mapped_column(ForeignKey('partners.id'), index=True)
    phone: Mapped[str] = mapped_column(String(32), nullable=False)
    enabled: Mapped[bool] = mapped_column(Boolean, default=True)
