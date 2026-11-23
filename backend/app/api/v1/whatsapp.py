from datetime import datetime,timezone
from fastapi import APIRouter,Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import MessageLog,WhatsAppTemplate

router=APIRouter(prefix='/whatsapp',tags=['whatsapp'])
@router.get('/templates')
async def list_templates(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(WhatsAppTemplate).order_by(WhatsAppTemplate.id))).all()
    return [{'name':t.name,'category':t.category,'status':t.status,'body':t.body_preview,'note':t.meta_note} for t in rows]
@router.post('/send')
async def send_message(payload:dict,db:AsyncSession=Depends(get_db)):
    numbers=payload.get('mobile_numbers') or payload.get('numbers') or []
    if isinstance(numbers,str):numbers=[n.strip() for n in numbers.replace('\n',',').split(',') if n.strip()]
    message=str(payload.get('message',''))
    row=MessageLog(recipients=','.join(numbers),message=message,status='Demo queued · no external send',created_at=datetime.now(timezone.utc).isoformat())
    db.add(row);await db.commit();return {'status':'demo_queued','recipients':len(numbers),'detail':'No WhatsApp provider was called. Configure a provider to enable live delivery.'}
