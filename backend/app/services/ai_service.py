import os
import json
from openai import OpenAI
from pydantic import BaseModel
from typing import TypeVar, Type, Any
import logging
from dotenv import load_dotenv

load_dotenv(override=True)

# Configure logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("TripGenei_AI_Service")

T = TypeVar("T", bound=BaseModel)

class AIService:
    _client = None

    @classmethod
    def get_client(cls):
        if cls._client is None:
            api_key = os.getenv("OPENAI_API_KEY")
            base_url = os.getenv("OPENAI_BASE_URL")
            
            if not api_key:
                logger.warning("OPENAI_API_KEY is missing! Set it in .env")
            
            if not base_url:
                logger.warning("OPENAI_BASE_URL is missing! Defaulting to OpenAI production.")
                
            timeout = int(os.getenv("REQUEST_TIMEOUT", "60"))
                
            import httpx
            http_client = httpx.Client(trust_env=False)
            cls._client = OpenAI(
                api_key=api_key or "sk-dummy",
                base_url=base_url,
                timeout=timeout,
                http_client=http_client
            )
            
            logger.info(f"AIService initialized with base_url: {base_url}")
            
        return cls._client

    @classmethod
    def _env_path(cls) -> str:
        from pathlib import Path
        return str(Path(__file__).resolve().parents[2] / ".env")

    @classmethod
    def get_model_name(cls) -> str:
        from dotenv import dotenv_values
        config = dotenv_values(cls._env_path())
        return config.get("MODEL_NAME", os.getenv("MODEL_NAME", "gpt-4o-mini"))

    @classmethod
    def get_fallback_models(cls) -> list[str]:
        from dotenv import dotenv_values
        config = dotenv_values(cls._env_path())
        raw = config.get("FALLBACK_MODELS", os.getenv("FALLBACK_MODELS", ""))
        return [m.strip() for m in raw.split(",") if m.strip()]
        
    @classmethod
    def get_temperature(cls) -> float:
        return float(os.getenv("TEMPERATURE", "0.7"))
        
    @classmethod
    def get_max_tokens(cls) -> int:
        return int(os.getenv("MAX_TOKENS", "4096"))
