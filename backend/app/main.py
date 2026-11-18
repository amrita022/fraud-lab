import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
os.environ['MPLCONFIGDIR'] = '/tmp/matplotlib'

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .core.config import settings
from .routers import health, dataset, models, experiments, comparison, inference, preprocessing

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("=" * 70)
    print(f"[Platform Boot] {settings.PROJECT_NAME}")
    print(f"[Engine] FastAPI v{settings.VERSION} running on {settings.HOST}:{settings.PORT}")
    print(f"[Algorithms] 5 Implemented, 2 Theoretical Research Scopes")
    print("=" * 70)
    yield
    print("[Platform Shutdown] Releasing model resources.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Interactive experimental research platform for financial fraud detection and anomaly identification.",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers under /api
app.include_router(health.router, prefix=settings.API_V1_STR)
app.include_router(dataset.router, prefix=settings.API_V1_STR)
app.include_router(preprocessing.router, prefix=settings.API_V1_STR)
app.include_router(models.router, prefix=settings.API_V1_STR)
app.include_router(experiments.router, prefix=settings.API_V1_STR)
app.include_router(comparison.router, prefix=settings.API_V1_STR)
app.include_router(inference.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "message": "Financial Fraud Detection & Anomaly Identification Research Bench API",
        "documentation": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
