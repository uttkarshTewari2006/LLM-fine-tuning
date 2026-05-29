import httpx

from app.config import Settings, get_settings
from app.models import GenerateRequest


class VLLMClient:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    async def healthcheck(self) -> None:
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.get(f"{self._settings.vllm_base_url}/health")
            response.raise_for_status()

    async def generate(self, request: GenerateRequest) -> dict[str, str | None]:
        payload = {
            "model": request.model or self._settings.model_name,
            "prompt": request.prompt,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
        }
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.post(
                f"{self._settings.vllm_base_url}/v1/completions",
                json=payload,
            )
            response.raise_for_status()

        body = response.json()
        choice = body["choices"][0]
        return {
            "model": body.get("model", payload["model"]),
            "text": choice.get("text", ""),
            "finish_reason": choice.get("finish_reason"),
        }


def get_vllm_client() -> VLLMClient:
    return VLLMClient(get_settings())

