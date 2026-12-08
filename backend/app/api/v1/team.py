import json
from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...core.database import get_db
from ...core.security import require_admin
from ...models import Role,TeamMember

router=APIRouter(prefix='/team',tags=['team'],dependencies=[Depends(require_admin)])
@router.get('/members')
async def members(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(TeamMember))).all();return [{'id':m.id,'name':m.name,'email':m.email,'mobile':m.mobile,'role_id':m.role_id,'status':m.status} for m in rows]
@router.post('/members',status_code=201)
async def add_member(payload:dict,db:AsyncSession=Depends(get_db)):
    m=TeamMember(name=str(payload.get('name','Team member')),email=str(payload.get('email','')),mobile=str(payload.get('mobile','')));db.add(m);await db.commit();await db.refresh(m);return {'id':m.id,'name':m.name,'email':m.email}
@router.get('/roles')
async def roles(db:AsyncSession=Depends(get_db)):
    rows=(await db.scalars(select(Role))).all();return [{'id':r.id,'name':r.name,'permissions':json.loads(r.permissions_json or '[]'),'members':0} for r in rows]
@router.post('/roles',status_code=201)
async def create_role(payload:dict,db:AsyncSession=Depends(get_db)):
    role=Role(name=str(payload.get('name','New role')),permissions_json=json.dumps(payload.get('permissions',[])));db.add(role);await db.commit();await db.refresh(role);return {'id':role.id,'name':role.name}
@router.put('/roles/{role_id}')
async def update_role(role_id:int,payload:dict,db:AsyncSession=Depends(get_db)):
    role=await db.get(Role,role_id)
    if not role:raise HTTPException(404,'Role not found')
    role.name=str(payload.get('name',role.name));role.permissions_json=json.dumps(payload.get('permissions',json.loads(role.permissions_json or '[]')));await db.commit();return {'id':role.id,'name':role.name}
@router.delete('/roles/{role_id}',status_code=204)
async def delete_role(role_id:int,db:AsyncSession=Depends(get_db)):
    role=await db.get(Role,role_id)
    if not role:raise HTTPException(404,'Role not found')
    await db.delete(role);await db.commit()
