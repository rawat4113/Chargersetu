import asyncio
from contextlib import asynccontextmanager, suppress
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.v1.router import api_router
from .core.config import settings
from .core.database import Base, SessionLocal, engine
from .models import *  # noqa: F403 - imports all model metadata for create_all
from .ocpp.handlers import router as websocket_router
from .ocpp.simulator import demo_simulator
from .seed.seed_data import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
    async with SessionLocal() as db:
        await seed_database(db)
    simulator = asyncio.create_task(demo_simulator())
    yield
    simulator.cancel()
    with suppress(asyncio.CancelledError): await simulator
    await engine.dispose()

app = FastAPI(title=settings.app_name, version=settings.app_version, description='ChargerSetu EV Charging Management System API', lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins, allow_credentials=True, allow_methods=['*'], allow_headers=['*'])
app.include_router(api_router, prefix='/api/v1')
app.include_router(websocket_router)

@app.get('/health', tags=['system'])
async def health():
    return {'status':'ok','name':settings.app_name,'version':settings.app_version}
