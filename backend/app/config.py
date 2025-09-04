from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite:///./medassist.db"
    
    # OpenAI API
    openai_api_key: Optional[str] = None
    openai_model: str = "gpt-4"
    
    # Application
    app_name: str = "MedAssist"
    debug: bool = False
    
    # CORS
    allowed_origins: list = ["http://localhost:4200", "http://localhost:3000"]
    
    class Config:
        env_file = ".env"


settings = Settings()
