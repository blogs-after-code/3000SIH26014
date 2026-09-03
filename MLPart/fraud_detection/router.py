"""
fraud_detection/router.py — Exposes fraud/anomaly checks as
POST /fraud-detection/check
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from fraud_detection.logic import check_parcel

router = APIRouter(prefix="/fraud-detection", tags=["fraud-detection"])


class CheckRequest(BaseModel):
    ulpin: str


@router.post("/check")
def check(req: CheckRequest):
    try:
        report = check_parcel(req.ulpin)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fraud check failed: {e}")

    return {
        "ulpin": report.ulpin,
        "risk_score": report.risk_score,
        "flags": report.flags,
        "reasons": report.reasons,
    }