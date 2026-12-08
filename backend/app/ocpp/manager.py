import asyncio, json, uuid
from datetime import datetime, timezone
from fastapi import WebSocket

class OcppManager:
    def __init__(self) -> None:
        self.chargers: dict[str, WebSocket] = {}
        self.dashboard_clients: set[WebSocket] = set()
        self.pending: dict[str, asyncio.Future] = {}
        self.logs: list[dict] = []

    async def connect_charger(self, charger_id: str, ws: WebSocket) -> None:
        await ws.accept(); self.chargers[charger_id] = ws
        await self.broadcast({'type':'charger_connected','chargerId':charger_id,'at':datetime.now(timezone.utc).isoformat()})

    async def disconnect_charger(self, charger_id: str) -> None:
        self.chargers.pop(charger_id, None)
        await self.broadcast({'type':'charger_disconnected','chargerId':charger_id,'at':datetime.now(timezone.utc).isoformat()})

    async def connect_dashboard(self, ws: WebSocket) -> None:
        await ws.accept(); self.dashboard_clients.add(ws)

    async def disconnect_dashboard(self, ws: WebSocket) -> None:
        self.dashboard_clients.discard(ws)

    async def broadcast(self, payload: dict) -> None:
        self.logs.append(payload)
        stale = []
        for ws in tuple(self.dashboard_clients):
            try: await ws.send_json(payload)
            except Exception: stale.append(ws)
        for ws in stale: self.dashboard_clients.discard(ws)

    async def send_command(self, charger_id: str, action: str, payload: dict, timeout: float = 5) -> dict:
        ws = self.chargers.get(charger_id)
        if not ws:
            return {'status':'NotConnected','simulated':True,'detail':'No live OCPP WebSocket for this charger; no physical command was sent.'}
        message_id = str(uuid.uuid4())
        future = asyncio.get_running_loop().create_future(); self.pending[message_id] = future
        await ws.send_json([2, message_id, action, payload])
        try: return await asyncio.wait_for(future, timeout=timeout)
        except asyncio.TimeoutError: return {'status':'Timeout','detail':'Charger did not return a CALLRESULT before timeout.'}
        finally: self.pending.pop(message_id, None)

    async def handle_frame(self, charger_id: str, ws: WebSocket, frame: dict | list) -> None:
        if isinstance(frame, dict):
            await self.broadcast({'type':'telemetry','chargerId':charger_id,**frame}); return
        if len(frame) < 3: return
        kind, message_id = frame[0], str(frame[1])
        if kind == 3 and message_id in self.pending:
            future = self.pending[message_id]
            payload = frame[2] if len(frame) > 2 and isinstance(frame[2], dict) else {}
            status = payload.get('status', 'Accepted')
            if not future.done(): future.set_result({'status':status,'payload':payload})
            return
        if kind == 4 and message_id in self.pending:
            future = self.pending[message_id]
            result = {'status':'CallError','errorCode':frame[2] if len(frame)>2 else 'InternalError','description':frame[3] if len(frame)>3 else 'OCPP CALLERROR','details':frame[4] if len(frame)>4 else {}}
            if not future.done(): future.set_result(result)
            return
        if kind != 2 or len(frame) < 4: return
        action, payload = frame[2], frame[3] or {}
        await self.broadcast({'type':'ocpp','chargerId':charger_id,'action':action,'payload':payload,'at':datetime.now(timezone.utc).isoformat()})
        response = {}
        if action == 'BootNotification': response={'status':'Accepted','currentTime':datetime.now(timezone.utc).isoformat(),'interval':60}
        elif action == 'Heartbeat': response={'currentTime':datetime.now(timezone.utc).isoformat()}
        elif action == 'StatusNotification': response={}
        elif action in ('StartTransaction','StopTransaction'): response={'transactionId':int(datetime.now().timestamp()),'idTagInfo':{'status':'Accepted'}}
        elif action == 'MeterValues': response={}
        await ws.send_json([3,message_id,response])
        await self.broadcast({'type':'ocpp_result','chargerId':charger_id,'action':action,'response':response})

manager = OcppManager()
