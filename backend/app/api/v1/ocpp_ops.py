from fastapi import APIRouter
from ...ocpp.manager import manager
from ...schemas import OcppCommand

router = APIRouter(prefix='/ocpp', tags=['ocpp'])

@router.post('/execute')
async def execute_command(command: OcppCommand):
    result = await manager.send_command(command.charger_id, command.action, command.payload)
    return {'charger_id':command.charger_id,'action':command.action,'request':command.payload,'response':result,'status':result.get('status','Unknown'),'live':command.charger_id in manager.chargers}
