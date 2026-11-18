import os
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
RESULTS_DIR = BASE_DIR / "backend" / "results" if (BASE_DIR / "backend").exists() else BASE_DIR / "results"

# Ensure directories exist
DATA_DIR.mkdir(parents=True, exist_ok=True)
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

class Settings(BaseModel):
    PROJECT_NAME: str = "Comparative Analysis of ML, Deep Learning & Emerging AI for Fraud Detection"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    HOST: str = os.getenv("HOST", "127.0.0.1")
    PORT: int = int(os.getenv("PORT", "8000"))
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]
    DATA_DIR: Path = DATA_DIR
    RESULTS_DIR: Path = RESULTS_DIR
    DATA_PATH: Path = DATA_DIR / "creditcard.csv"
    RESULTS_PATH: Path = RESULTS_DIR / "experiments.json"

settings = Settings()
