from datetime import datetime, timezone
from secrets import token_hex

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.database import get_db
from ...models import Charger, MaintenanceTicket

router = APIRouter(prefix='/public', tags=['public'])


def complaint_id() -> str:
    return f"VM{datetime.now(timezone.utc).strftime('%y%m%d%H%M')}{token_hex(2).upper()}"


@router.get('/chargers/{charger_id}')
async def public_charger(charger_id: str, db: AsyncSession = Depends(get_db)) -> dict:
    charger = await db.scalar(select(Charger).where(Charger.charger_id == charger_id))
    if not charger:
        raise HTTPException(404, 'Charger not found')
    return {'charger': {
        'charger_id': charger.charger_id,
        'status': charger.status,
        'power_kw': charger.power_kw,
        'model': charger.model,
        'manufacturer': charger.manufacturer,
        'serial_number': charger.serial_number,
        'roaming_available': charger.roaming_available,
        'last_seen': charger.last_seen,
    }}


@router.post('/complaints', status_code=201)
async def create_public_complaint(
    charger_id: str = Form(...),
    customer_name: str = Form(...),
    customer_phone: str = Form(...),
    customer_email: str = Form(...),
    charger_serial_number: str = Form(''),
    charger_type: str = Form(''),
    charger_details: str = Form(''),
    issue_category: str = Form(...),
    issue_description: str = Form(...),
    complaint_date: str = Form(''),
    repeat_issue: str = Form('No'),
    remarks: str = Form(''),
    attachment_type: str = Form('Upload From Device'),
    attachment_link: str = Form(''),
    attachment: UploadFile | None = File(None),
    db: AsyncSession = Depends(get_db),
) -> dict:
    charger = await db.scalar(select(Charger).where(Charger.charger_id == charger_id))
    if not charger:
        raise HTTPException(404, 'Charger not found')
    cid = complaint_id()
    ticket = MaintenanceTicket(
        complaint_id=cid,
        title=f'{issue_category} · {charger_id}',
        charger_id=charger_id,
        priority='High' if issue_category.lower() in {'payment issue', 'payment deducted', 'charger not responding'} else 'Medium',
        status='Open',
        description=issue_description,
        updated_at=datetime.now(timezone.utc).strftime('%m/%d/%Y'),
        customer_name=customer_name.strip(),
        customer_phone=customer_phone.strip(),
        customer_email=customer_email.strip(),
        charger_serial_number=charger_serial_number.strip(),
        charger_type=charger_type.strip(),
        charger_details=charger_details.strip(),
        issue_category=issue_category.strip(),
        complaint_date=complaint_date.strip() or datetime.now(timezone.utc).date().isoformat(),
        repeat_issue=repeat_issue.strip(),
        remarks=remarks.strip(),
        attachment_type=attachment_type.strip(),
        attachment_name=(attachment_link.strip() if attachment_type == 'Attachment Link' else ((attachment.filename or '').strip() if attachment else '')),
    )
    db.add(ticket)
    await db.commit()
    return {'complaint_id': cid, 'status': 'Open', 'message': 'Your complaint has been submitted successfully.'}
