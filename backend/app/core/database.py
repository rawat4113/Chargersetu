from collections.abc import AsyncGenerator
import json
import ssl

from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from .config import settings


class Base(DeclarativeBase):
    pass


def async_database_settings(raw_url: str) -> tuple[str, dict]:
    url = make_url(raw_url)
    connect_args: dict = {}
    if url.drivername in {'mysql', 'mysql+pymysql', 'mysql+mysqldb', 'mysql+mysqlconnector'}:
        query = dict(url.query)
        ssl_option = query.pop('ssl', None)
        if ssl_option is not None:
            value = ssl_option[0] if isinstance(ssl_option, tuple) else ssl_option
            try:
                parsed = json.loads(value)
            except (TypeError, json.JSONDecodeError):
                parsed = str(value).strip().lower() not in {'0', 'false', 'no', 'off', ''}
            if isinstance(parsed, dict) and set(parsed) == {'rejectUnauthorized'} and isinstance(parsed['rejectUnauthorized'], bool):
                tls = ssl.create_default_context()
                if not parsed['rejectUnauthorized']:
                    tls.check_hostname = False
                    tls.verify_mode = ssl.CERT_NONE
                connect_args['ssl'] = tls
            elif isinstance(parsed, bool):
                connect_args['ssl'] = parsed
            else:
                raise ValueError('Unsupported DATABASE_URL SSL query format.')
        url = url.set(drivername='mysql+asyncmy', query=query)
    return url.render_as_string(hide_password=False), connect_args


_database_url, _connect_args = async_database_settings(settings.database_url)
engine = create_async_engine(_database_url, connect_args=_connect_args, echo=False, future=True, pool_pre_ping=True)
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionLocal() as session:
        yield session
