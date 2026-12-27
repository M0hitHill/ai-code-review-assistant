import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.reviewer import (
    ReviewerConfigurationError,
    ReviewerServiceError,
    review_code,
)
from app.schemas import ReviewRequest, ReviewResponse

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

origins = [
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

app = FastAPI(
    title="AI Code Review Assistant API",
    description="AI-assisted code review API. Findings are suggestions and require human verification.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict[str, str | bool]:
    return {
        "status": "ok",
        "provider_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
    }


@app.post("/api/review", response_model=ReviewResponse)
def create_review(payload: ReviewRequest) -> ReviewResponse:
    try:
        return review_code(payload)
    except ReviewerConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except ReviewerServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
