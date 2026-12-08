from fastapi import APIRouter,Depends
from sqlalchemy import func,select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import DriverWallet

router=APIRouter(prefix='/wallets',tags=['wallets'])
@router.get('')
async def list_wallets(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(DriverWallet).order_by(DriverWallet.driver_name))).all()
    return [{'name':w.driver_name,'company':w.company,'balance':w.balance,'added':w.added_total,'spent':w.spent_total,'refunded':w.refunded_total,'sessions':w.sessions_count} for w in rows]
@router.get('/summary')
async def wallet_summary(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(DriverWallet))).all()
    return {'held':sum(w.balance for w in rows),'drivers':sum(1 for w in rows if w.balance>0),'added':sum(w.added_total for w in rows),'spent':sum(w.spent_total for w in rows),'refunded':sum(w.refunded_total for w in rows)}
