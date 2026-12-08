from sqlalchemy import Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from ..core.database import Base

class ChargingSession(Base):
    __tablename__ = 'charging_sessions'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    transaction_id: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    charger_id: Mapped[str] = mapped_column(String(100), index=True)
    station_id: Mapped[int] = mapped_column(ForeignKey('stations.id'), index=True)
    mobile: Mapped[str] = mapped_column(String(32), default='')
    session_type: Mapped[str] = mapped_column(String(24), default='UPI')
    roaming: Mapped[bool] = mapped_column(default=False)
    started_at: Mapped[str] = mapped_column(String(40), index=True)
    ended_at: Mapped[str] = mapped_column(String(40), default='')
    energy_kwh: Mapped[float] = mapped_column(Float, default=0)
    amount_inr: Mapped[float] = mapped_column(Float, default=0)
    soc_start: Mapped[float] = mapped_column(Float, default=0)
    soc_end: Mapped[float] = mapped_column(Float, default=0)
    peak_kw: Mapped[float] = mapped_column(Float, default=0)
    end_reason: Mapped[str] = mapped_column(String(80), default='Local')
    status: Mapped[str] = mapped_column(String(32), default='Completed')

class Tariff(Base):
    __tablename__ = 'tariffs'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    selling_price: Mapped[float] = mapped_column(Float, default=29.5)
    base_rate: Mapped[float] = mapped_column(Float, default=15)
    electricity_rate: Mapped[float] = mapped_column(Float, default=10)
    gst_percent: Mapped[float] = mapped_column(Float, default=18)
    charger_count: Mapped[int] = mapped_column(Integer, default=1)

class RfidUser(Base):
    __tablename__ = 'rfid_users'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    tag: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    user_type: Mapped[str] = mapped_column(String(32), default='Individual')
    phone: Mapped[str] = mapped_column(String(32), default='')
    company: Mapped[str] = mapped_column(String(120), default='')
    status: Mapped[str] = mapped_column(String(24), default='Active')
    outstanding: Mapped[float] = mapped_column(Float, default=0)
    sessions_count: Mapped[int] = mapped_column(Integer, default=0)

class MaintenanceTicket(Base):
    __tablename__ = 'maintenance_tickets'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(180))
    charger_id: Mapped[str] = mapped_column(String(100), default='—')
    priority: Mapped[str] = mapped_column(String(24), default='Medium')
    status: Mapped[str] = mapped_column(String(32), default='Open')
    assignee: Mapped[str] = mapped_column(String(120), default='—')
    site_visit: Mapped[str] = mapped_column(String(24), default='No')
    description: Mapped[str] = mapped_column(Text, default='')
    updated_at: Mapped[str] = mapped_column(String(40), default='')
    complaint_id: Mapped[str] = mapped_column(String(40), unique=True, nullable=True)
    customer_name: Mapped[str] = mapped_column(String(120), default='')
    customer_phone: Mapped[str] = mapped_column(String(40), default='')
    customer_email: Mapped[str] = mapped_column(String(180), default='')
    charger_serial_number: Mapped[str] = mapped_column(String(120), default='')
    charger_type: Mapped[str] = mapped_column(String(80), default='')
    charger_details: Mapped[str] = mapped_column(Text, default='')
    issue_category: Mapped[str] = mapped_column(String(100), default='')
    complaint_date: Mapped[str] = mapped_column(String(40), default='')
    repeat_issue: Mapped[str] = mapped_column(String(40), default='No')
    remarks: Mapped[str] = mapped_column(Text, default='')
    attachment_type: Mapped[str] = mapped_column(String(40), default='')
    attachment_name: Mapped[str] = mapped_column(String(255), default='')
