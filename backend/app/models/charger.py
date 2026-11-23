from sqlalchemy import Boolean, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column
from ..core.database import Base

class Charger(Base):
    __tablename__ = 'chargers'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    charger_id: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    station_id: Mapped[int] = mapped_column(ForeignKey('stations.id'), index=True)
    status: Mapped[str] = mapped_column(String(24), default='Offline')
    power_kw: Mapped[float] = mapped_column(Float, default=7.4)
    connector_count: Mapped[int] = mapped_column(Integer, default=1)
    model: Mapped[str] = mapped_column(String(100), default='ChargeSetu')
    manufacturer: Mapped[str] = mapped_column(String(100), default='Chargesetu')
    serial_number: Mapped[str] = mapped_column(String(100), default='')
    firmware_version: Mapped[str] = mapped_column(String(64), default='Not available')
    last_seen: Mapped[str] = mapped_column(String(32), default='')
    total_energy_kwh: Mapped[float] = mapped_column(Float, default=0)
    roaming_available: Mapped[bool] = mapped_column(Boolean, default=False)

class Connector(Base):
    __tablename__ = 'connectors'
    __table_args__ = (UniqueConstraint('charger_id', 'connector_no'),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    charger_id: Mapped[str] = mapped_column(ForeignKey('chargers.charger_id'), index=True)
    connector_no: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(24), default='Available')
    connector_type: Mapped[str] = mapped_column(String(48), default='CCS2')
    current_type: Mapped[str] = mapped_column(String(8), default='DC')
    max_power_kw: Mapped[float] = mapped_column(Float, default=120)
    mac_address: Mapped[str] = mapped_column(String(32), default='No MAC')

class OcppLog(Base):
    __tablename__ = 'ocpp_logs'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    charger_id: Mapped[str] = mapped_column(String(100), index=True)
    timestamp: Mapped[str] = mapped_column(String(40), index=True)
    level: Mapped[str] = mapped_column(String(16), default='INFO')
    action: Mapped[str] = mapped_column(String(60), default='Heartbeat')
    direction: Mapped[str] = mapped_column(String(24), default='received')
    message: Mapped[str] = mapped_column(Text, default='{}')

class StatusIncident(Base):
    __tablename__ = 'status_incidents'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    charger_id: Mapped[str] = mapped_column(String(100), index=True)
    status: Mapped[str] = mapped_column(String(24))
    started_at: Mapped[str] = mapped_column(String(40))
    ended_at: Mapped[str] = mapped_column(String(40), default='')
    duration: Mapped[str] = mapped_column(String(40), default='')

class FirmwareFile(Base):
    __tablename__ = 'firmware_files'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    charger_id: Mapped[str] = mapped_column(String(100), index=True)
    filename: Mapped[str] = mapped_column(String(240))
    notes: Mapped[str] = mapped_column(Text, default='')
    status: Mapped[str] = mapped_column(String(32), default='Uploaded')
    uploaded_at: Mapped[str] = mapped_column(String(40), default='')
