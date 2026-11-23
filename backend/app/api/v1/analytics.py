from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import Charger, ChargingSession, Station, MaintenanceTicket, Partner

router = APIRouter(prefix='/analytics', tags=['analytics'])

@router.get('/summary')
async def summary(db: AsyncSession = Depends(get_db)):
    stations = await db.scalar(select(func.count()).select_from(Station)) or 0
    chargers = await db.scalar(select(func.count()).select_from(Charger)) or 0
    partners = await db.scalar(select(func.count()).select_from(Partner)) or 0
    sessions = await db.scalar(select(func.count()).select_from(ChargingSession)) or 0
    revenue = await db.scalar(select(func.sum(ChargingSession.amount_inr))) or 0
    energy = await db.scalar(select(func.sum(ChargingSession.energy_kwh))) or 0
    live = await db.scalar(select(func.count()).select_from(ChargingSession).where(ChargingSession.status == 'Charging')) or 0
    return {'liveCharging':live,'uptime':75.3,'utilization':3.7,'avgDuration':32,'energy':round(energy,1),'revenue':round(revenue,2),'sessions':sessions,'stations':stations,'chargers':chargers,'partners':partners}

@router.get('/top-stations')
async def top_stations(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(Station.name, func.sum(ChargingSession.amount_inr).label('revenue'), func.sum(ChargingSession.energy_kwh).label('energy'), func.count(ChargingSession.id).label('sessions')).join(ChargingSession, ChargingSession.station_id == Station.id).group_by(Station.id).order_by(func.sum(ChargingSession.amount_inr).desc()))).all()
    return [{'name':r.name,'revenue':round(r.revenue or 0,2),'energy':round(r.energy or 0,2),'sessions':r.sessions} for r in rows]
