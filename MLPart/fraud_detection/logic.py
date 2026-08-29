"""
fraud_detection/logic.py — Rule-based anomaly detection over a parcel's
registration history, ownership records, and dispute/encumbrance status.

Per the "start with rules, upgrade to a model later" advice: every rule here
returns a plain reason string, so results stay explainable — important for
both your SIH demo and for any real legal/compliance use.

Rules implemented (all computable from your existing schema, no extra data
needed):
  1. Same doc_ref reused across multiple different parcels — potential
     forged/reused registration document.
  2. Ownership shares for a parcel don't sum to ~100%.
  3. A 'sale' or 'transfer' registered while the parcel had an ACTIVE
     dispute at that time.
  4. A 'sale' registered while the parcel was under an active mortgage
     (encumbrance.status = 'mortgaged') with no NOC noted.
  5. Rapid resale — multiple sale/transfer transactions on the same parcel
     within a short window (possible flipping / benami pattern).

Swap-later note: once you have enough historical data, the same "input:
parcel → output: flags + reasons" contract lets you drop in scikit-learn's
IsolationForest instead of these rules without changing the API.
"""
from dataclasses import dataclass, field
from datetime import timedelta

from db import get_connection

RAPID_RESALE_WINDOW_DAYS = 90
MIN_OWNERSHIP_SHARE_TOTAL = 95.0   # allow small rounding slack
MAX_OWNERSHIP_SHARE_TOTAL = 105.0


@dataclass
class FraudReport:
    ulpin: str
    risk_score: int  # 0-100, higher = more suspicious. Simple sum of rule weights, capped at 100.
    flags: list = field(default_factory=list)   # short codes, e.g. "reused_doc_ref"
    reasons: list = field(default_factory=list)  # human-readable explanations, 1:1 with flags


def _parse_share(share_str: str) -> float:
    """Ownership share is stored as free text (e.g. '50%', '1/2', '50').
    Best-effort parse to a percentage; unparseable shares are skipped
    rather than guessed at."""
    if not share_str:
        return None
    s = share_str.strip().replace("%", "")
    try:
        if "/" in s:
            num, den = s.split("/")
            return 100 * float(num) / float(den)
        return float(s)
    except (ValueError, ZeroDivisionError):
        return None


def check_reused_doc_ref(cur, ulpin: str) -> tuple[bool, str]:
    """Flag if any doc_ref used in this parcel's registration history is
    also used by a DIFFERENT parcel — a real registration document should
    only ever apply to one transaction/parcel."""
    cur.execute(
        "SELECT doc_ref FROM registration WHERE parcel_ulpin = %s AND doc_ref IS NOT NULL",
        (ulpin,),
    )
    doc_refs = [r["doc_ref"] for r in cur.fetchall()]
    if not doc_refs:
        return False, ""

    cur.execute(
        "SELECT DISTINCT parcel_ulpin FROM registration "
        "WHERE doc_ref = ANY(%s) AND parcel_ulpin != %s",
        (doc_refs, ulpin),
    )
    other_parcels = [r["parcel_ulpin"] for r in cur.fetchall()]
    if other_parcels:
        return True, f"doc_ref also appears on {len(other_parcels)} other parcel(s): {other_parcels[:5]}"
    return False, ""


def check_ownership_shares(cur, ulpin: str) -> tuple[bool, str]:
    """Flag if the parsed ownership shares for this parcel don't sum to
    roughly 100% — could mean missing co-owners, data entry error, or a
    deliberately obscured ownership structure."""
    cur.execute("SELECT share FROM ror WHERE parcel_ulpin = %s", (ulpin,))
    shares = [_parse_share(r["share"]) for r in cur.fetchall()]
    parsed = [s for s in shares if s is not None]
    if not parsed:
        return False, ""  # nothing parseable — don't guess, don't flag

    total = sum(parsed)
    if total < MIN_OWNERSHIP_SHARE_TOTAL or total > MAX_OWNERSHIP_SHARE_TOTAL:
        return True, f"ownership shares sum to {total:.1f}% (expected ~100%)"
    return False, ""


def check_transfer_during_dispute(cur, ulpin: str) -> tuple[bool, str]:
    """Flag if a sale/transfer was registered while the parcel had an
    active dispute — selling contested land is a classic fraud pattern."""
    cur.execute(
        "SELECT status FROM disputes WHERE parcel_ulpin = %s AND status = 'active'",
        (ulpin,),
    )
    if not cur.fetchone():
        return False, ""

    cur.execute(
        "SELECT COUNT(*) AS n FROM registration "
        "WHERE parcel_ulpin = %s AND transaction_type IN ('sale', 'transfer')",
        (ulpin,),
    )
    row = cur.fetchone()
    if row and row["n"] > 0:
        return True, f"{row['n']} sale/transfer transaction(s) registered while parcel has an ACTIVE dispute"
    return False, ""


def check_sale_while_mortgaged(cur, ulpin: str) -> tuple[bool, str]:
    """Flag if a sale was registered while the parcel is under an active
    mortgage — legal, but only with lender NOC, which this data can't
    confirm, so it's surfaced as a flag for manual review, not a hard block."""
    cur.execute(
        "SELECT status FROM encumbrance WHERE parcel_ulpin = %s AND status = 'mortgaged'",
        (ulpin,),
    )
    if not cur.fetchone():
        return False, ""

    cur.execute(
        "SELECT COUNT(*) AS n FROM registration WHERE parcel_ulpin = %s AND transaction_type = 'sale'",
        (ulpin,),
    )
    row = cur.fetchone()
    if row and row["n"] > 0:
        return True, f"{row['n']} sale(s) registered while parcel is under an active mortgage — verify lender NOC"
    return False, ""


def check_rapid_resale(cur, ulpin: str) -> tuple[bool, str]:
    """Flag if the same parcel was sold/transferred more than once within
    a short window — a common pattern in property-flipping or benami
    (proxy ownership) fraud schemes."""
    cur.execute(
        "SELECT transaction_date FROM registration "
        "WHERE parcel_ulpin = %s AND transaction_type IN ('sale', 'transfer') "
        "ORDER BY transaction_date",
        (ulpin,),
    )
    dates = [r["transaction_date"] for r in cur.fetchall() if r["transaction_date"]]
    if len(dates) < 2:
        return False, ""

    window = timedelta(days=RAPID_RESALE_WINDOW_DAYS)
    for i in range(1, len(dates)):
        if dates[i] - dates[i - 1] <= window:
            return True, (
                f"resold within {(dates[i] - dates[i - 1]).days} days "
                f"({dates[i - 1]} → {dates[i]}), under the {RAPID_RESALE_WINDOW_DAYS}-day rapid-resale threshold"
            )
    return False, ""


# Each rule: (flag_code, weight, check_function). Weight is how much this
# rule adds to the 0-100 risk score if triggered — tune freely.
RULES = [
    ("reused_doc_ref", 35, check_reused_doc_ref),
    ("ownership_shares_invalid", 20, check_ownership_shares),
    ("transfer_during_dispute", 40, check_transfer_during_dispute),
    ("sale_while_mortgaged", 25, check_sale_while_mortgaged),
    ("rapid_resale", 20, check_rapid_resale),
]


def check_parcel(ulpin: str) -> FraudReport:
    conn = get_connection()
    try:
        cur = conn.cursor()

        # Confirm the parcel exists before running rules against it.
        cur.execute("SELECT ulpin FROM parcels WHERE ulpin = %s", (ulpin,))
        if not cur.fetchone():
            raise ValueError(f"Parcel {ulpin} not found")

        flags, reasons, score = [], [], 0
        for flag_code, weight, check_fn in RULES:
            triggered, reason = check_fn(cur, ulpin)
            if triggered:
                flags.append(flag_code)
                reasons.append(reason)
                score += weight

        return FraudReport(
            ulpin=ulpin,
            risk_score=min(score, 100),
            flags=flags,
            reasons=reasons,
        )
    finally:
        conn.close()