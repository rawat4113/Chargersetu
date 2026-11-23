import secrets
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import Partner, WhatsAppAlertNumber, BankKYC
from ...schemas import PartnerCreate

router = APIRouter(prefix='/partners', tags=['partners'])

@router.get('')
async def list_partners(db: AsyncSession = Depends(get_db)):
    rows = (await db.scalars(select(Partner).order_by(Partner.id.desc()))).all()
    return [{'id':p.id,'organisation_name':p.organisation_name,'email':p.email,'mobile':p.mobile,'type':p.partner_type,'revenue_share':p.revenue_share,'created_at':p.created_at} for p in rows]

@router.post('', status_code=201)
async def create_partner(payload: PartnerCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.scalar(select(Partner).where(Partner.email == payload.email))
    if existing: raise HTTPException(409, 'A partner with this email already exists.')
    password = secrets.token_urlsafe(9)
    partner = Partner(organisation_name=payload.organisation_name,email=payload.email,mobile=payload.mobile,partner_type=payload.partner_type,revenue_share=payload.revenue_share,password=password,created_at=datetime.now(timezone.utc).isoformat())
    db.add(partner); await db.flush()
    for phone in payload.whatsapp_numbers: db.add(WhatsAppAlertNumber(partner_id=partner.id,phone=phone))
    if any((payload.beneficiary_name,payload.account_number,payload.ifsc,payload.pan,payload.gstin)):
        db.add(BankKYC(partner_id=partner.id,beneficiary_name=payload.beneficiary_name,account_number=payload.account_number,ifsc=payload.ifsc,pan=payload.pan,gstin=payload.gstin))
    await db.commit(); await db.refresh(partner)
    return {'id':partner.id,'organisation_name':partner.organisation_name,'email':partner.email,'mobile':partner.mobile,'type':partner.partner_type,'revenue_share':partner.revenue_share,'temporary_password':password,'created_at':partner.created_at}
