"""
entity_matching/router.py — Exposes fuzzy name matching as:
  POST /entity-matching/match      — match one name against existing owners
  GET  /entity-matching/benami-scan — scan whole DB for name-variant clusters
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from entity_matching.logic import match_name, find_potential_benami_clusters, DEFAULT_THRESHOLD

router = APIRouter(prefix="/entity-matching", tags=["entity-matching"])


class MatchRequest(BaseModel):
    name: str
    threshold: int = DEFAULT_THRESHOLD
    exclude_ulpin: str | None = None  # skip matches on this parcel, if checking "matches anyone else"


@router.post("/match")
def match(req: MatchRequest):
    try:
        result = match_name(req.name, threshold=req.threshold, exclude_ulpin=req.exclude_ulpin)
        return {
            "query_name": result.query_name,
            "matches": result.matches,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Entity matching failed: {e}")


@router.get("/benami-scan")
def benami_scan(threshold: int = DEFAULT_THRESHOLD):
    """Scans the entire ror table for clusters of similar owner names
    across different parcels. Can be slow on large datasets — see logic.py
    docstring."""
    try:
        clusters = find_potential_benami_clusters(threshold=threshold)
        return {"threshold": threshold, "cluster_count": len(clusters), "clusters": clusters}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Benami scan failed: {e}")