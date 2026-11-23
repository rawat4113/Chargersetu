import json
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import NotificationSettings, ReceiptSettings

router = APIRouter(prefix='/settings', tags=['settings'])
DEFAULT_RECIPIENTS = ['9904940009', '9001736823', '9898151677']
DEFAULT_ALERTS = {
    'Charger offline': True,
    'Charger back online': True,
    'Charger fault detected': True,
    'Charger fault resolved': True,
    'Charging session started': False,
    'Charging session ended': True,
}

async def load_rows(db: AsyncSession):
    notifications = await db.get(NotificationSettings, 1)
    receipt = await db.get(ReceiptSettings, 1)
    if notifications is None:
        notifications = NotificationSettings(id=1, recipients_json=json.dumps(DEFAULT_RECIPIENTS), alerts_json=json.dumps(DEFAULT_ALERTS))
        db.add(notifications)
    if receipt is None:
        receipt = ReceiptSettings(id=1)
        db.add(receipt)
    await db.flush()
    return notifications, receipt

def as_response(notifications: NotificationSettings, receipt: ReceiptSettings):
    return {
        'recipients': json.loads(notifications.recipients_json or '[]'),
        'alerts': json.loads(notifications.alerts_json or '{}'),
        'receipt': {
            'support_email': receipt.support_email,
            'show_address': receipt.show_address,
            'show_phone': receipt.show_phone,
            'address': receipt.address,
            'terms_url': receipt.terms_url,
            'privacy_url': receipt.privacy_url,
            'refund_url': receipt.refund_url,
        },
    }

@router.get('')
async def get_settings(db: AsyncSession = Depends(get_db)):
    notifications, receipt = await load_rows(db)
    await db.commit()
    return as_response(notifications, receipt)

@router.put('')
async def update_settings(payload: dict, db: AsyncSession = Depends(get_db)):
    notifications, receipt = await load_rows(db)
    if 'recipients' in payload:
        notifications.recipients_json = json.dumps(payload['recipients'])
    if 'alerts' in payload:
        notifications.alerts_json = json.dumps(payload['alerts'])
    receipt_payload = payload.get('receipt', payload if any(k in payload for k in ('support_email', 'show_address', 'show_phone', 'terms_url', 'privacy_url', 'refund_url')) else {})
    for field in ('support_email', 'show_address', 'show_phone', 'terms_url', 'privacy_url', 'refund_url'):
        if field in receipt_payload:
            setattr(receipt, field, receipt_payload[field])
    await db.commit()
    return as_response(notifications, receipt)
