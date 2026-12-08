from fastapi import APIRouter, Depends

from ...core.security import require_authenticated
from . import analytics, partners, stations, chargers, upi, ocpp_ops, rfid, tickets, whatsapp, wallets, team, settings, ai_assistant

api_router = APIRouter(dependencies=[Depends(require_authenticated)])
for module in (analytics, partners, stations, chargers, upi, ocpp_ops, rfid, tickets, whatsapp, wallets, team, settings, ai_assistant):
    api_router.include_router(module.router)
