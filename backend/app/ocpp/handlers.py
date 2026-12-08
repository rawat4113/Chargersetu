import hashlib
import hmac
import json
from datetime import datetime, timezone

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy import select

from ..core.database import SessionLocal
from ..models.auth import AuthSession, AuthWebSocketTicket, UserAccount
from .manager import manager

router = APIRouter()


async def dashboard_user_allowed(ws: WebSocket) -> bool:
    raw_token = ws.cookies.get('chargerset_session')
    raw_ticket = ws.query_params.get('ticket', '')
    if not raw_token or not raw_ticket:
        return False
    token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
    ticket_hash = hashlib.sha256(raw_ticket.encode('utf-8')).hexdigest()
    async with SessionLocal() as db:
        session = await db.get(AuthSession, token_hash)
        if not session:
            return False
        expires_at = session.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at <= datetime.now(timezone.utc):
            return False
        ticket = await db.scalar(
            select(AuthWebSocketTicket)
            .where(AuthWebSocketTicket.ticket_hash == ticket_hash)
            .with_for_update()
        )
        if not ticket or not hmac.compare_digest(ticket.session_token_hash, session.token_hash):
            return False
        ticket_expires_at = ticket.expires_at
        if ticket_expires_at.tzinfo is None:
            ticket_expires_at = ticket_expires_at.replace(tzinfo=timezone.utc)
        if ticket_expires_at <= datetime.now(timezone.utc):
            return False
        user = await db.get(UserAccount, session.user_id)
        await db.delete(ticket)
        await db.commit()
        return bool(user and user.is_active)


@router.websocket('/ws/ocpp/{charger_id}')
async def ocpp_socket(ws: WebSocket, charger_id: str):
    await manager.connect_charger(charger_id, ws)
    try:
        while True:
            raw = await ws.receive_text()
            try:
                frame = json.loads(raw)
            except json.JSONDecodeError:
                await ws.send_json([4, 'invalid', 'FormationViolation', 'Frame must be valid JSON', {}])
                continue
            await manager.handle_frame(charger_id, ws, frame)
    except WebSocketDisconnect:
        await manager.disconnect_charger(charger_id)


@router.websocket('/ws/dashboard')
async def dashboard_socket(ws: WebSocket):
    if not await dashboard_user_allowed(ws):
        await ws.close(code=4401, reason='Authentication required')
        return
    await manager.connect_dashboard(ws)
    try:
        await ws.send_json({'type': 'connected', 'message': 'ChargerSetu live dashboard stream ready'})
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect_dashboard(ws)
