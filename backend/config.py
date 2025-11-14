from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Environment
    APP_ENV: str = "development"
    
    # Server
    PORT: int = 8000
    
    # Database
    MONGODB_URI: str
    
    # JWT Authentication
    JWT_SECRET: str
    JWT_EXPIRES_IN: int = 86400  # 24 hours in seconds
    
    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True
    )
    
    @property
    def is_production(self) -> bool:
        """Check if running in production environment."""
        return self.APP_ENV == "production"


settings = Settings()