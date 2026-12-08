import asyncio
from datetime import datetime, timezone
from .manager import manager

async def demo_simulator(interval: float = 5) -> None:
    tick = 0
    while True:
        await asyncio.sleep(interval); tick += 1
        for charger_id in ('chargersetu-DC-120', 'chargersetu-01'):
            status = 'Available' if charger_id.endswith('120') else 'Unavailable'
            await manager.broadcast({'type':'telemetry','chargerId':charger_id,'action':'Heartbeat','direction':'received','status':status,'meterValue':round(46.1 + (tick % 8)*0.6,1),'at':datetime.now(timezone.utc).isoformat(),'demo':True})
