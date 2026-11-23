from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import ChargingSession, Tariff

router = APIRouter(tags=['sessions and tariffs'])

@router.get('/sessions')
async def list_sessions(mode: str = 'all', status: str | None = None, limit: int = 500, db: AsyncSession = Depends(get_db)):
    q=select(ChargingSession).order_by(ChargingSession.started_at.desc()).limit(min(limit,1000))
    if mode == 'roaming': q=q.where(ChargingSession.roaming.is_(True))
    if mode == 'direct': q=q.where(ChargingSession.roaming.is_(False))
    if status: q=q.where(ChargingSession.status==status)
    rows=(await db.scalars(q)).all()
    return [{'session_id':s.transaction_id,'date_time':s.started_at,'mobile':s.mobile,'charger_id':s.charger_id,'energy':s.energy_kwh,'type':s.session_type,'amount':s.amount_inr,'end_reason':s.end_reason,'status':s.status,'roaming':s.roaming} for s in rows]

@router.get('/tariffs')
async def list_tariffs(db: AsyncSession = Depends(get_db)):
    rows=(await db.scalars(select(Tariff).order_by(Tariff.id))).all()
    return [{'id':t.id,'name':t.name,'selling_price':t.selling_price,'base_rate':t.base_rate,'electricity_rate':t.electricity_rate,'chargers':t.charger_count,'schedules':'—'} for t in rows]

@router.post('/tariffs', status_code=201)
async def create_tariff(payload: dict, db: AsyncSession = Depends(get_db)):
    tariff=Tariff(name=str(payload.get('name','Standard tariff')),selling_price=float(payload.get('selling_price',29.5)),base_rate=float(payload.get('base_rate',15)),electricity_rate=float(payload.get('electricity_rate',10)),gst_percent=float(payload.get('gst_percent',18)),charger_count=int(payload.get('charger_count',1)))
    db.add(tariff); await db.commit(); return {'id':tariff.id,'name':tariff.name}
