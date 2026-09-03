"""
change_detection/router.py — Exposes change detection as
POST /change-detection/analyze
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from change_detection.logic import analyze_parcel

router = APIRouter(prefix="/change-detection", tags=["change-detection"])


class AnalyzeRequest(BaseModel):
    ulpin: str
    before_start: str  # YYYY-MM-DD
    before_end: str
    after_start: str
    after_end: str
    max_cloud: int = 20


@router.post("/analyze")
def analyze(req: AnalyzeRequest):
    try:
        report = analyze_parcel(
            ulpin=req.ulpin,
            before_start=req.before_start,
            before_end=req.before_end,
            after_start=req.after_start,
            after_end=req.after_end,
            max_cloud=req.max_cloud,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Satellite analysis failed: {e}")

    return {
        "ulpin": report.ulpin,
        "before_date": report.before_date,
        "after_date": report.after_date,
        "vegetation_loss_pct": report.vegetation_loss_pct,
        "built_up_gain_pct": report.built_up_gain_pct,
        "flags": report.flags,
        "summary": report.summary,
    }