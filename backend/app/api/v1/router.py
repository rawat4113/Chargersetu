from fastapi import APIRouter
from . import analytics, partners, stations, chargers, upi, ocpp_ops, rfid, tickets, whatsapp, wallets, team, settings, ai_assistant

api_router = APIRouter()
for module in (analytics, partners, stations, chargers, upi, ocpp_ops, rfid, tickets, whatsapp, wallets, team, settings, ai_assistant):
    api_router.include_router(module.router)
