from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    name: str = "llama-platform-api"
    env: str = "dev"
    model_name: str = "fine-tuned-llama"
    vllm_base_url: str = "http://localhost:8001"
    request_timeout_seconds: float = 30.0

    model_config = SettingsConfigDict(env_prefix="APP_", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()
