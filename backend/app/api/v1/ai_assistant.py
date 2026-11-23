from fastapi import APIRouter,Depends
from sqlalchemy import func,select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import Charger,ChargingSession,Station
from ...schemas import ChatMessage

router=APIRouter(prefix='/ai',tags=['ai assistant'])
@router.post('/chat')
async def chat(payload:ChatMessage,db:AsyncSession=Depends(get_db)):
    q=payload.message.lower()
    sessions=await db.scalar(select(func.count()).select_from(ChargingSession)) or 0
    revenue=await db.scalar(select(func.sum(ChargingSession.amount_inr))) or 0
    energy=await db.scalar(select(func.sum(ChargingSession.energy_kwh))) or 0
    chargers=(await db.scalars(select(Charger))).all(); stations=await db.scalar(select(func.count()).select_from(Station)) or 0
    if any(k in q for k in ('revenue','earning','income')): answer=f"Your network has recorded ₹{revenue:,.2f} in demo revenue across {sessions} sessions."
    elif 'station' in q: answer=f"There are {stations} stations in the network: Mahed Corporation Station and The Fern Residency."
    elif 'offline' in q or 'charger' in q: answer=f"There are {sum(1 for c in chargers if c.status.lower()=='offline')} offline chargers out of {len(chargers)}. chargersetu-01 is currently offline in the demo data."
    elif 'energy' in q or 'kwh' in q: answer=f"The seeded network has delivered {energy:,.1f} kWh across {sessions} sessions."
    else: answer=f"I found {sessions} charging sessions, {stations} stations, and {len(chargers)} chargers in the current network. Ask me about revenue, energy, stations, or charger status."
    return {'answer':answer,'source':'live_database_metrics'}
