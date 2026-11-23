from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from ..core.database import Base

class Role(Base):
    __tablename__ = 'roles'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True)
    permissions_json: Mapped[str] = mapped_column(Text, default='[]')

class TeamMember(Base):
    __tablename__ = 'team_members'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(180), unique=True)
    mobile: Mapped[str] = mapped_column(String(32), default='')
    role_id: Mapped[int | None] = mapped_column(ForeignKey('roles.id'), nullable=True)
    status: Mapped[str] = mapped_column(String(24), default='Invited')

class NotificationSettings(Base):
    __tablename__ = 'notification_settings'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    recipients_json: Mapped[str] = mapped_column(Text, default='[]')
    alerts_json: Mapped[str] = mapped_column(Text, default='{}')

class ReceiptSettings(Base):
    __tablename__ = 'receipt_settings'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    support_email: Mapped[str] = mapped_column(String(180), default='info@chargersetu.com')
    show_address: Mapped[bool] = mapped_column(Boolean, default=True)
    show_phone: Mapped[bool] = mapped_column(Boolean, default=True)
    address: Mapped[str] = mapped_column(Text, default='-, -, Gandhinagar, Gujarat - -')
    terms_url: Mapped[str] = mapped_column(Text, default='')
    privacy_url: Mapped[str] = mapped_column(Text, default='')
    refund_url: Mapped[str] = mapped_column(Text, default='')
