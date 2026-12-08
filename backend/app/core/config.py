from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = 'ChargerSetu'
    app_version: str = '3.1.0'
    database_url: str = 'sqlite+aiosqlite:///./chargersetu.db'
    ocpp_heartbeat_interval: int = 60
    gst_percent: float = 18.0
    whatsapp_api_url: str = ''
    whatsapp_access_token: str = ''
    razorpay_webhook_secret: str = ''
    cors_origins: str = 'http://localhost:3000,http://127.0.0.1:3000'
    model_config = SettingsConfigDict(env_file='.env', extra='ignore', case_sensitive=False)

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(',') if origin.strip()]


settings = Settings()
