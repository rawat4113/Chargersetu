from datetime import datetime,timezone
from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import MaintenanceTicket

router=APIRouter(prefix='/tickets',tags=['tickets'])
@router.get('')
async def list_tickets(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(MaintenanceTicket).order_by(MaintenanceTicket.id.desc()))).all()
    return [{'id':t.id,'complaint_id':t.complaint_id or f'TKT-{t.id}','title':t.title,'charger':t.charger_id,'priority':t.priority,'status':t.status,'assignee':t.assignee,'site_visit':t.site_visit,'updated_at':t.updated_at,'customer_name':t.customer_name,'customer_phone':t.customer_phone,'customer_email':t.customer_email,'issue_category':t.issue_category,'complaint_date':t.complaint_date,'attachment_name':t.attachment_name} for t in rows]
@router.get('/counts')
async def ticket_counts(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(MaintenanceTicket))).all();return {'All':len(rows),**{s:sum(1 for t in rows if t.status.lower()==s.lower()) for s in ['Open','Assigned','In progress','On hold','Waiting for parts','Resolved','Closed','Cancelled']}}
@router.post('',status_code=201)
async def create_ticket(payload:dict,db:AsyncSession=Depends(get_db)):
    t=MaintenanceTicket(title=str(payload.get('title','New ticket')),charger_id=str(payload.get('charger','—')),priority=str(payload.get('priority','Medium')),status='Open',description=str(payload.get('description','')),updated_at=datetime.now(timezone.utc).strftime('%m/%d/%Y'))
    db.add(t);await db.commit();await db.refresh(t);return {'id':t.id,'title':t.title,'status':t.status}
@router.delete('/{ticket_id}',status_code=204)
async def delete_ticket(ticket_id:int,db:AsyncSession=Depends(get_db)):
    t=await db.get(MaintenanceTicket,ticket_id)
    if not t:raise HTTPException(404,'Ticket not found')
    await db.delete(t);await db.commit()
