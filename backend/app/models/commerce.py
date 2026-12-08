from sqlalchemy import Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from ..core.database import Base

class WhatsAppTemplate(Base):
    __tablename__ = 'whatsapp_templates'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), unique=True)
    category: Mapped[str] = mapped_column(String(24), default='UTILITY')
    status: Mapped[str] = mapped_column(String(32), default='Pending review')
    body_preview: Mapped[str] = mapped_column(Text, default='')
    meta_note: Mapped[str] = mapped_column(String(120), default='')

class MessageLog(Base):
    __tablename__ = 'message_logs'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    recipients: Mapped[str] = mapped_column(Text)
    message: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default='Demo queued')
    created_at: Mapped[str] = mapped_column(String(40), default='')

class DriverWallet(Base):
    __tablename__ = 'driver_wallets'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    driver_name: Mapped[str] = mapped_column(String(140), index=True)
    company: Mapped[str] = mapped_column(String(140), default='—')
    balance: Mapped[float] = mapped_column(Float, default=0)
    added_total: Mapped[float] = mapped_column(Float, default=0)
    spent_total: Mapped[float] = mapped_column(Float, default=0)
    refunded_total: Mapped[float] = mapped_column(Float, default=0)
    sessions_count: Mapped[int] = mapped_column(Integer, default=0)

class WalletTransaction(Base):
    __tablename__ = 'wallet_transactions'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    wallet_id: Mapped[int] = mapped_column(ForeignKey('driver_wallets.id'), index=True)
    transaction_type: Mapped[str] = mapped_column(String(24))
    amount: Mapped[float] = mapped_column(Float)
    created_at: Mapped[str] = mapped_column(String(40), default='')
    reference: Mapped[str] = mapped_column(String(100), default='')
