from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import Charger, ChargingSession, Station
from ...schemas import StationCreate

router = APIRouter(prefix='/stations', tags=['stations'])

@router.get('')
async def list_stations(db: AsyncSession = Depends(get_db)):
    stations = (await db.scalars(select(Station).order_by(Station.id))).all(); result=[]
    for s in stations:
        count=await db.scalar(select(func.count()).select_from(Charger).where(Charger.station_id==s.id)) or 0
        energy=await db.scalar(select(func.sum(ChargingSession.energy_kwh)).where(ChargingSession.station_id==s.id)) or 0
        revenue=await db.scalar(select(func.sum(ChargingSession.amount_inr)).where(ChargingSession.station_id==s.id)) or 0
        result.append({'id':s.id,'name':s.name,'chargers':count,'energy':round(energy,3),'status':s.status,'location':s.city,'revenue':round(revenue,2),'latitude':s.latitude,'longitude':s.longitude,'address':s.address})
    return result

@router.post('', status_code=201)
async def create_station(payload: StationCreate, db: AsyncSession = Depends(get_db)):
    station=Station(**payload.model_dump()); db.add(station); await db.commit(); await db.refresh(station); return {'id':station.id,'name':station.name,'status':station.status}

@router.get('/{station_id}')
async def station_detail(station_id: int, db: AsyncSession = Depends(get_db)):
    s=await db.get(Station,station_id)
    if not s: raise HTTPException(404,'Station not found')
    chargers=(await db.scalars(select(Charger).where(Charger.station_id==station_id))).all()
    sessions=(await db.scalars(select(ChargingSession).where(ChargingSession.station_id==station_id).order_by(ChargingSession.id.desc()).limit(100))).all()
    return {'station':{'id':s.id,'name':s.name,'address':s.address,'city':s.city,'latitude':s.latitude,'longitude':s.longitude,'onsite_contact':s.onsite_contact,'emergency_contact':s.emergency_contact,'status':s.status,'operating_hours':s.operating_hours,'amenities':s.amenities,'documents':s.documents},'chargers':[{'charger_id':c.charger_id,'model':c.model,'power_kw':c.power_kw,'connectors':c.connector_count,'last_seen':c.last_seen,'status':c.status} for c in chargers],'sessions':[{'session_id':t.transaction_id,'date_time':t.started_at,'mobile':t.mobile,'charger_id':t.charger_id,'energy':t.energy_kwh,'type':t.session_type,'amount':t.amount_inr,'end_reason':t.end_reason,'status':t.status} for t in sessions]}

@router.put('/{station_id}')
async def update_station(station_id: int, payload: dict, db: AsyncSession = Depends(get_db)):
    station = await db.get(Station, station_id)
    if not station: raise HTTPException(404, 'Station not found')
    for field in ('name', 'address', 'city', 'latitude', 'longitude', 'onsite_contact', 'emergency_contact', 'operating_hours', 'amenities', 'status'):
        if field in payload: setattr(station, field, payload[field])
    await db.commit(); await db.refresh(station)
    return {'id': station.id, 'name': station.name, 'status': station.status}
