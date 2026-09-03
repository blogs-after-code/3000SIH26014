"""
main.py — Single FastAPI app for MLPart, combining all three ML features:
  - Satellite Change Detection   → /change-detection/*
  - Fraud / Anomaly Detection    → /fraud-detection/*
  - Entity Matching              → /entity-matching/*

Usage:
    cp .env.example .env       # fill in DATABASE_URL (no API key needed)
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8001

Then browse http://localhost:8001/docs to see and test every endpoint
from all three features in one place.
"""
from dotenv import load_dotenv

load_dotenv()  # reads MLPart/.env — must run before importing the routers,
                # since they import db.py, which reads DATABASE_URL at call time

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from change_detection.router import router as change_detection_router
from fraud_detection.router import router as fraud_detection_router
from entity_matching.router import router as entity_matching_router

app = FastAPI(title="Land Stack — ML Services")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    print(f"Unhandled error in ML service: {exc}")
    from fastapi.responses import JSONResponse
    return JSONResponse(
        status_code=500,
        content={"detail": "ML service error occurred.", "error": str(exc)},
        headers={"Access-Control-Allow-Origin": "*"},
    )


from fastapi.exceptions import RequestValidationError


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    from fastapi.responses import JSONResponse
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()},
        headers={"Access-Control-Allow-Origin": "*"},
    )


app.include_router(change_detection_router)
app.include_router(fraud_detection_router)
app.include_router(entity_matching_router)


@app.get("/")
def health():
    return {"status": "ok", "features": ["change-detection", "fraud-detection", "entity-matching"]}