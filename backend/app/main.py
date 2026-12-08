from contextlib import asynccontextmanager
from sqlalchemy import text

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from .api.v1.auth import router as auth_router
from .api.v1.public import router as public_router
from .api.v1.router import api_router
from .core.config import settings
from .core.database import Base, engine
from .models import *  # noqa: F403 - imports all model metadata for create_all
from .ocpp.handlers import router as websocket_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
        if connection.dialect.name == 'sqlite':
            columns = {row[1] for row in (await connection.execute(text('PRAGMA table_info(user_accounts)'))).fetchall()}
            if 'permissions_json' not in columns:
                await connection.execute(text("ALTER TABLE user_accounts ADD COLUMN permissions_json VARCHAR(2000) DEFAULT '[]'"))
            ticket_columns = {row[1] for row in (await connection.execute(text('PRAGMA table_info(maintenance_tickets)'))).fetchall()}
            additions = {
                'complaint_id': 'VARCHAR(40)', 'customer_name': 'VARCHAR(120)', 'customer_phone': 'VARCHAR(40)',
                'customer_email': 'VARCHAR(180)', 'charger_serial_number': 'VARCHAR(120)', 'charger_type': 'VARCHAR(80)',
                'charger_details': 'TEXT', 'issue_category': 'VARCHAR(100)', 'complaint_date': 'VARCHAR(40)',
                'repeat_issue': 'VARCHAR(40)', 'remarks': 'TEXT', 'attachment_type': 'VARCHAR(40)', 'attachment_name': 'VARCHAR(255)',
            }
            for column, kind in additions.items():
                if column not in ticket_columns:
                    await connection.execute(text(f"ALTER TABLE maintenance_tickets ADD COLUMN {column} {kind} DEFAULT ''"))
    yield
    await engine.dispose()


app = FastAPI(title=settings.app_name, version=settings.app_version, description='ChargerSetu EV Charging Management System API', lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins, allow_credentials=True, allow_methods=['*'], allow_headers=['*'])
app.include_router(auth_router, prefix='/api/v1')
app.include_router(public_router, prefix='/api/v1')
app.include_router(api_router, prefix='/api/v1')
app.include_router(websocket_router)


@app.get('/health', tags=['system'])
@app.get('/_app/health', tags=['system'])
async def health():
    return {'status': 'ok', 'name': settings.app_name, 'version': settings.app_version}


# The container serves the compiled SPA and API from one origin. Local Preview
# continues to use Vite's /api and /ws proxies.
_frontend_dist = Path(__file__).resolve().parents[2] / 'frontend' / 'dist'
if _frontend_dist.is_dir():
    app.mount('/assets', StaticFiles(directory=_frontend_dist / 'assets', check_dir=False), name='frontend-assets')

    @app.get('/{full_path:path}', include_in_schema=False)
    async def frontend_fallback(full_path: str):
        candidate = (_frontend_dist / full_path).resolve()
        if candidate.is_file() and _frontend_dist.resolve() in candidate.parents:
            return FileResponse(candidate)
        return FileResponse(_frontend_dist / 'index.html')
