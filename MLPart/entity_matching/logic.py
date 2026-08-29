"""
entity_matching/logic.py — Fuzzy name matching over the ror (ownership)
table, using rapidfuzz.

Use cases this supports:
  1. New registration comes in with an owner name — check if it fuzzy-matches
     someone who already owns land elsewhere in the system (catches typos,
     transliteration differences, or deliberate near-duplicate spellings).
  2. Detect potential benami (proxy ownership) patterns: the same real
     person holding multiple parcels under slightly varied name spellings.

Swap-later note: rapidfuzz is intentionally lightweight — if this needs to
scale to record-linkage across many fields (name + address + DOB, not just
name), swap to the `recordlinkage` or `splink` libraries later without
changing the /entity-matching/match API shape.
"""
from dataclasses import dataclass, field

from rapidfuzz import fuzz, process

from db import get_connection

DEFAULT_THRESHOLD = 80  # 0-100 similarity score; rapidfuzz convention


@dataclass
class MatchResult:
    query_name: str
    matches: list = field(default_factory=list)
    # each match: {"owner_name": str, "similarity": float, "parcel_ulpin": str, "ownership_type": str}


def _load_all_owners() -> list[dict]:
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT owner_name, parcel_ulpin, ownership_type FROM ror WHERE owner_name IS NOT NULL")
        return cur.fetchall()
    finally:
        conn.close()


def match_name(query_name: str, threshold: int = DEFAULT_THRESHOLD, exclude_ulpin: str | None = None) -> MatchResult:
    """Find existing owners in the ror table whose name fuzzy-matches
    query_name at or above `threshold` similarity (0-100).

    exclude_ulpin: optionally skip matches on this parcel — useful when
    checking "does this name match anyone ELSE" during a new registration
    for a specific parcel, so it doesn't just match itself.
    """
    owners = _load_all_owners()
    if exclude_ulpin:
        owners = [o for o in owners if o["parcel_ulpin"] != exclude_ulpin]

    if not owners:
        return MatchResult(query_name=query_name, matches=[])

    names = [o["owner_name"] for o in owners]

    # token_sort_ratio handles word-order differences ("Kumar Ram" vs "Ram Kumar");
    # good default for Indian naming conventions where order sometimes varies.
    scored = process.extract(
        query_name, names, scorer=fuzz.token_sort_ratio, limit=None
    )

    matches = []
    seen = set()  # dedupe identical (owner_name, parcel_ulpin) pairs
    for matched_name, score, idx in scored:
        if score < threshold:
            continue
        owner = owners[idx]
        key = (owner["owner_name"], owner["parcel_ulpin"])
        if key in seen:
            continue
        seen.add(key)
        matches.append({
            "owner_name": owner["owner_name"],
            "similarity": round(score, 1),
            "parcel_ulpin": owner["parcel_ulpin"],
            "ownership_type": owner["ownership_type"],
        })

    matches.sort(key=lambda m: m["similarity"], reverse=True)
    return MatchResult(query_name=query_name, matches=matches)


def find_potential_benami_clusters(threshold: int = DEFAULT_THRESHOLD) -> list[dict]:
    """Scan the WHOLE ror table for clusters of near-duplicate owner names
    across DIFFERENT parcels — a heuristic for spotting the same person
    holding multiple properties under varied name spellings.

    Returns a list of clusters, each with the names involved and which
    parcels they're tied to. This is O(n^2) on distinct owner names — fine
    for a hackathon-scale dataset, but note this doesn't scale to a huge
    real-world registry without indexing/blocking first.
    """
    owners = _load_all_owners()
    distinct_names = sorted({o["owner_name"] for o in owners})

    clusters = []
    visited = set()
    for i, name in enumerate(distinct_names):
        if name in visited:
            continue
        group = [name]
        for other in distinct_names[i + 1:]:
            if other in visited:
                continue
            score = fuzz.token_sort_ratio(name, other)
            if score >= threshold:
                group.append(other)
                visited.add(other)
        if len(group) > 1:
            visited.update(group)
            parcels_involved = sorted({
                o["parcel_ulpin"] for o in owners if o["owner_name"] in group
            })
            clusters.append({
                "name_variants": group,
                "parcels_involved": parcels_involved,
            })

    return clusters

    