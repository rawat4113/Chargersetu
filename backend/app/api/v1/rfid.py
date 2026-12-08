from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import RfidUser

router=APIRouter(prefix='/rfid',tags=['rfid'])
@router.get('')
async def list_users(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(RfidUser).order_by(RfidUser.name))).all()
    return [{'id':u.id,'name':u.name,'tag':u.tag,'type':u.user_type,'phone':u.phone,'company':u.company,'status':u.status,'outstanding':u.outstanding,'sessions':u.sessions_count} for u in rows]
@router.post('',status_code=201)
async def create_user(payload:dict,db:AsyncSession=Depends(get_db)):
    user=RfidUser(name=str(payload.get('name','New user')),tag=str(payload.get('tag','CS-'+str(len(payload)))),user_type=str(payload.get('type','Individual')),phone=str(payload.get('phone','')),company=str(payload.get('company','')))
    db.add(user);await db.commit();await db.refresh(user);return {'id':user.id,'name':user.name,'tag':user.tag,'status':user.status}
