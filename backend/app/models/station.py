from sqlalchemy import Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from ..core.database import Base

class Station(Base):
    __tablename__ = 'stations'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    partner_id: Mapped[int] = mapped_column(ForeignKey('partners.id'), default=1, index=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    address: Mapped[str] = mapped_column(Text, default='')
    city: Mapped[str] = mapped_column(String(80), default='')
    state: Mapped[str] = mapped_column(String(80), default='Gujarat')
    postal_code: Mapped[str] = mapped_column(String(16), default='')
    latitude: Mapped[float] = mapped_column(Float, default=0)
    longitude: Mapped[float] = mapped_column(Float, default=0)
    onsite_contact: Mapped[str] = mapped_column(String(32), default='')
    emergency_contact: Mapped[str] = mapped_column(String(32), default='')
    operating_hours: Mapped[str] = mapped_column(String(120), default='24 hours')
    amenities: Mapped[str] = mapped_column(Text, default='[]')
    documents: Mapped[str] = mapped_column(Text, default='[]')
    status: Mapped[str] = mapped_column(String(24), default='Active')
