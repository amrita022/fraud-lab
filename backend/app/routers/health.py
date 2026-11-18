from fastapi import APIRouter
from ..core.config import settings

router = APIRouter(prefix="/health", tags=["Health"])

@router.get("")
def check_health():
    return {
        "status": "online",
        "version": settings.VERSION,
        "projectName": settings.PROJECT_NAME,
        "environment": "development",
        "algorithmsLoaded": 7,
        "trainableAlgorithms": 5,
        "researchAlgorithms": 2,
    }
