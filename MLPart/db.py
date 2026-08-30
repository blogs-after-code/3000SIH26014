"""
db.py — Shared Postgres connection helper used by all three ML features
(change_detection, fraud_detection, entity_matching), so each one doesn't
reimplement its own connection logic.
"""
import os
import psycopg2
import psycopg2.extras
from dotenv import load_dotenv

load_dotenv()


def get_connection():
    """Open a new connection to the same Postgres DB your Express backend
    uses (see backend/src/config/db.js). Reads DATABASE_URL from .env."""
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise RuntimeError("DATABASE_URL is not set — check MLPart/.env")
    return psycopg2.connect(database_url, cursor_factory=psycopg2.extras.RealDictCursor)