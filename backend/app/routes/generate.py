import httpx
from fastapi import APIRouter, Depends, HTTPException, status

from app.models import GenerateRequest, GenerateResponse
from app.services.vllm_client import VLLMClient, get_vllm_client

router = APIRouter(tags=["generation"])


@router.post("/v1/generate", response_model=GenerateResponse)
async def generate(
    request: GenerateRequest,
    client: VLLMClient = Depends(get_vllm_client),
) -> GenerateResponse:
    try:
        response = await client.generate(request)
    except (KeyError, IndexError) as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="vLLM returned an unexpected response shape",
        ) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"vLLM request failed: {exc}",
        ) from exc

    return GenerateResponse(**response)

