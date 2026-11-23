from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...models import Charger, Connector, FirmwareFile, OcppLog, Station, StatusIncident
from ...schemas import ChargerCreate

router = APIRouter(prefix='/chargers', tags=['chargers'])

@router.get('')
async def list_chargers(db: AsyncSession = Depends(get_db)):
    rows=(await db.scalars(select(Charger).order_by(Charger.id))).all(); out=[]
    for c in rows:
        s=await db.get(Station,c.station_id)
        out.append({'id':c.charger_id,'charger_id':c.charger_id,'status':c.status,'station':s.name if s else '—','power':f'{c.power_kw:g} kW','power_kw':c.power_kw,'connectors':c.connector_count,'lastSeen':c.last_seen,'energy':c.total_energy_kwh,'state':'Commissioned','model':c.model})
    return out

@router.post('', status_code=201)
async def create_charger(payload: ChargerCreate, db: AsyncSession = Depends(get_db)):
    if await db.scalar(select(Charger).where(Charger.charger_id==payload.charger_id)): raise HTTPException(409,'Charger ID already exists')
    c=Charger(**payload.model_dump()); db.add(c); await db.flush()
    for n in range(1,payload.connector_count+1): db.add(Connector(charger_id=c.charger_id,connector_no=n,max_power_kw=payload.power_kw))
    await db.commit(); return {'charger_id':c.charger_id,'status':c.status}

@router.get('/{charger_id}')
async def charger_detail(charger_id: str, db: AsyncSession = Depends(get_db)):
    c=await db.scalar(select(Charger).where(Charger.charger_id==charger_id))
    if not c: raise HTTPException(404,'Charger not found')
    connectors=(await db.scalars(select(Connector).where(Connector.charger_id==charger_id))).all()
    logs=(await db.scalars(select(OcppLog).where(OcppLog.charger_id==charger_id).order_by(OcppLog.id.desc()).limit(100))).all()
    incidents=(await db.scalars(select(StatusIncident).where(StatusIncident.charger_id==charger_id).order_by(StatusIncident.id.desc()).limit(100))).all()
    firmware=(await db.scalars(select(FirmwareFile).where(FirmwareFile.charger_id==charger_id))).all()
    return {'charger':{'charger_id':c.charger_id,'status':c.status,'power_kw':c.power_kw,'model':c.model,'manufacturer':c.manufacturer,'serial_number':c.serial_number,'firmware_version':c.firmware_version,'last_seen':c.last_seen,'total_energy_kwh':c.total_energy_kwh,'roaming_available':c.roaming_available},'connectors':[{'connector_no':x.connector_no,'status':x.status,'connector_type':x.connector_type,'current_type':x.current_type,'max_power_kw':x.max_power_kw,'mac_address':x.mac_address} for x in connectors],'logs':[{'timestamp':x.timestamp,'level':x.level,'action':x.action,'direction':x.direction,'message':x.message} for x in logs],'incidents':[{'status':x.status,'started_at':x.started_at,'ended_at':x.ended_at,'duration':x.duration} for x in incidents],'firmware':[{'filename':f.filename,'status':f.status,'notes':f.notes,'uploaded_at':f.uploaded_at} for f in firmware]}

@router.post('/{charger_id}/firmware', status_code=201)
async def upload_firmware(charger_id: str, file: UploadFile = File(...), notes: str = Form(''), db: AsyncSession = Depends(get_db)):
    if not await db.scalar(select(Charger).where(Charger.charger_id==charger_id)): raise HTTPException(404,'Charger not found')
    if file.size and file.size > 20 * 1024 * 1024: raise HTTPException(413,'Firmware file exceeds 20 MiB')
    row=FirmwareFile(charger_id=charger_id,filename=file.filename or 'firmware.bin',notes=notes,status='Uploaded · demo',uploaded_at=datetime.now(timezone.utc).isoformat())
    db.add(row); await db.commit(); return {'id':row.id,'filename':row.filename,'status':row.status}

@router.put('/{charger_id}')
async def update_charger(charger_id: str, payload: dict, db: AsyncSession = Depends(get_db)):
    charger = await db.scalar(select(Charger).where(Charger.charger_id == charger_id))
    if not charger: raise HTTPException(404, 'Charger not found')
    for field in ('status', 'power_kw', 'model', 'manufacturer', 'serial_number', 'firmware_version', 'roaming_available'):
        if field in payload: setattr(charger, field, payload[field])
    await db.commit(); await db.refresh(charger)
    return {'charger_id': charger.charger_id, 'status': charger.status}
