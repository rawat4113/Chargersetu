import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from .manager import manager

router = APIRouter()

@router.websocket('/ws/ocpp/{charger_id}')
async def ocpp_socket(ws: WebSocket, charger_id: str):
    await manager.connect_charger(charger_id, ws)
    try:
        while True:
            raw = await ws.receive_text()
            try: frame = json.loads(raw)
            except json.JSONDecodeError:
                await ws.send_json([4,'invalid','FormationViolation', 'Frame must be valid JSON', {}]); continue
            await manager.handle_frame(charger_id, ws, frame)
    except WebSocketDisconnect:
        await manager.disconnect_charger(charger_id)

@router.websocket('/ws/dashboard')
async def dashboard_socket(ws: WebSocket):
    await manager.connect_dashboard(ws)
    try:
        await ws.send_json({'type':'connected','message':'ChargerSetu live dashboard stream ready'})
        while True: await ws.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect_dashboard(ws)
