from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse

from app.services.vllm_client import VLLMClient, get_vllm_client

router = APIRouter(tags=["health"])


@router.get("/healthz")
async def healthz() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/readyz")
async def readyz(client: VLLMClient = Depends(get_vllm_client)) -> JSONResponse:
    try:
        await client.healthcheck()
    except Exception as exc:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "degraded", "detail": str(exc)},
        )

    return JSONResponse(status_code=status.HTTP_200_OK, content={"status": "ready"})

