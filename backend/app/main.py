from fastapi import FastAPI
from prometheus_client import make_asgi_app

from app.config import get_settings
from app.routes.generate import router as generate_router
from app.routes.health import router as health_router

settings = get_settings()

app = FastAPI(title=settings.name)
app.include_router(health_router)
app.include_router(generate_router)
app.mount("/metrics", make_asgi_app())


@app.get("/")
async def root() -> dict[str, str]:
    return {
        "service": settings.name,
        "environment": settings.env,
        "model": settings.model_name,
    }
