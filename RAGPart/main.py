"""
main.py — FastAPI service exposing the RAG assistant as POST /assistant/ask

Usage:
    cp .env.example .env    # fill in GOOGLE_API_KEY and DATABASE_URL
    python ingest.py          # run once, first
    uvicorn main:app --reload

Test:
    curl -X POST http://localhost:8000/assistant/ask \
      -H "Content-Type: application/json" \
      -d '{"question": "Why cant I build on my land?", "ulpin": "UP-1234-5678-9012"}'
"""
import os
import psycopg2
import psycopg2.extras
from pgvector.psycopg2 import register_vector
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()  # reads RAGPart/.env — see .env.example

GOOGLE_API_KEY = os.environ.get("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise SystemExit("Set GOOGLE_API_KEY first")

# Reuse the SAME connection string your Node backend uses — see
# backend/src/config/db.js. Recommend creating a read-only DB user for this
# service rather than reusing the app's full-access credentials.
DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    raise SystemExit("Set DATABASE_URL (same value your backend/src/config/db.js uses)")

client = genai.Client(api_key=GOOGLE_API_KEY)

app = FastAPI(title="Land Stack RAG Assistant")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    print(f"Unhandled server error in RAG service: {exc}")
    from fastapi.responses import JSONResponse
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal error occurred. Please try again.", "error": str(exc)},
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


class AskRequest(BaseModel):
    question: str
    ulpin: str | None = None  # pass this when the question is about a specific parcel


def get_db_connection():
    conn = psycopg2.connect(DATABASE_URL, cursor_factory=psycopg2.extras.RealDictCursor)
    register_vector(conn)  # lets psycopg2 send/receive Python lists as pgvector's VECTOR type
    return conn


from decimal import Decimal
from datetime import date, datetime


def sanitize_json(obj):
    if isinstance(obj, dict):
        return {k: sanitize_json(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [sanitize_json(v) for v in obj]
    elif isinstance(obj, Decimal):
        return float(obj)
    elif isinstance(obj, (date, datetime)):
        return obj.isoformat()
    return obj


def fetch_parcel_data(ulpin: str) -> dict:
    """Fetch the full 8-layer unified record for a parcel by its ULPIN, queried
    directly from BhoomiGrid's Postgres schema. Call this whenever the user's
    question is about their own specific parcel."""
    try:
        conn = get_db_connection()
    except Exception as e:
        print(f"DB connection error in fetch_parcel_data: {e}")
        return {"error": f"Database temporarily unavailable: {e}"}

    try:
        cur = conn.cursor()

        # parcels.ulpin is the PRIMARY KEY here — this one stays "ulpin"
        cur.execute("SELECT ulpin, district, state, area FROM parcels WHERE ulpin = %s", (ulpin,))
        parcel = cur.fetchone()
        if not parcel:
            return {"error": "parcel not found"}

        # Every table below references parcels via the FOREIGN KEY column
        # "parcel_ulpin" (see backend/src/config/schema.sql) — not "ulpin"
        cur.execute("SELECT owner_name, ownership_type, share FROM ror WHERE parcel_ulpin = %s", (ulpin,))
        ownership = cur.fetchall()

        cur.execute(
            "SELECT transaction_type, transaction_date, parties, doc_ref "
            "FROM registration WHERE parcel_ulpin = %s ORDER BY transaction_date DESC",
            (ulpin,),
        )
        registration_history = cur.fetchall()

        cur.execute("SELECT land_use_type, master_plan_ref FROM zoning_info WHERE parcel_ulpin = %s", (ulpin,))
        zoning = cur.fetchone()

        cur.execute(
            "SELECT status, approval_date, doc_ref FROM building_permissions "
            "WHERE parcel_ulpin = %s ORDER BY approval_date DESC LIMIT 1",
            (ulpin,),
        )
        building_permission = cur.fetchone()

        cur.execute("SELECT status, lender, details FROM encumbrance WHERE parcel_ulpin = %s", (ulpin,))
        encumbrance = cur.fetchone()

        cur.execute("SELECT status, case_ref, details FROM disputes WHERE parcel_ulpin = %s", (ulpin,))
        dispute = cur.fetchone()

        cur.execute("SELECT water, electricity, sewerage FROM utilities WHERE parcel_ulpin = %s", (ulpin,))
        utilities = cur.fetchone()

        cur.execute(
            "SELECT assessed_value, tax_status, last_paid FROM tax_records WHERE parcel_ulpin = %s", (ulpin,)
        )
        tax = cur.fetchone()

        return sanitize_json({
            "parcel": parcel,
            "ownership": ownership,
            "registration_history": registration_history,
            "zoning": zoning,
            "building_permission": building_permission,
            "encumbrance": encumbrance,
            "dispute": dispute,
            "utilities": utilities,
            "tax": tax,
        })
    except Exception as e:
        print(f"Error querying parcel data: {e}")
        return {"error": f"Failed to fetch parcel data: {e}"}
    finally:
        try:
            conn.close()
        except Exception:
            pass


# --- Retrieval ---------------------------------------------------------------
def retrieve_chunks(question: str, top_k: int = 3) -> list[str]:
    try:
        q_embedding = client.models.embed_content(
            model="models/gemini-embedding-001",
            contents=question,
            config=types.EmbedContentConfig(output_dimensionality=768),
        ).embeddings[0].values
    except Exception as e:
        print(f"Embedding error: {e}")
        return []

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        # <=> is pgvector's cosine-distance operator — smaller is more similar.
        cur.execute(
            "SELECT content FROM land_docs ORDER BY embedding <=> %s::vector LIMIT %s",
            (q_embedding, top_k),
        )
        rows = cur.fetchall()
        return [r["content"] for r in rows]
    except Exception as e:
        print(f"Vector search error: {e}")
        return []
    finally:
        try:
            conn.close()
        except Exception:
            pass


# --- Endpoint ------------------------------------------------------------
@app.post("/assistant/ask")
def ask(req: AskRequest):
    try:
        retrieved = retrieve_chunks(req.question)
    except Exception as e:
        print(f"Retrieval error: {e}")
        retrieved = []

    context_block = "\n".join(f"- {c}" for c in retrieved) if retrieved else "No specific document rules found."

    prompt = f"""You are a land governance assistant. Answer ONLY using the information given below.
If the question is about a specific parcel, use the fetch_parcel_data tool to get its live details.
Always mention which rule or record your answer is based on.

Relevant rules/documents:
{context_block}

Citizen's ULPIN (if given): {req.ulpin or "none provided"}

Question: {req.question}
"""

    models_to_try = [
        "models/gemini-3.6-flash",
        "models/gemini-3.7-flash",
        "models/gemini-flash-latest",
        "gemini-3.6-flash",
        "models/gemini-2.5-flash",
        "models/gemini-1.5-flash",
        "models/gemini-2.0-flash",
    ]

    last_err = None
    for model_name in models_to_try:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(tools=[fetch_parcel_data]),
            )
            ans_text = getattr(response, "text", None)
            if not ans_text and getattr(response, "candidates", None):
                parts = []
                for part in response.candidates[0].content.parts:
                    if getattr(part, "text", None):
                        parts.append(part.text)
                ans_text = "".join(parts)

            if ans_text:
                return {"answer": ans_text, "sources_used": retrieved}
        except Exception as e:
            last_err = e
            print(f"Model {model_name} failed: {e}. Trying fallback model...")

    print(f"All models failed in /assistant/ask. Error: {last_err}")
    return {
        "answer": "The AI assistant is currently experiencing high service demand. Please try asking your question again in a moment, or view your parcel records directly.",
        "sources_used": retrieved,
    }


# ---------------------------------------------------------------------------
# Mount MLPart Routers (Unifying RAG & ML Services on Port 8000)
# ---------------------------------------------------------------------------
import sys

ml_part_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "MLPart"))
if ml_part_dir not in sys.path:
    sys.path.insert(0, ml_part_dir)

try:
    from change_detection.router import router as change_detection_router
    from fraud_detection.router import router as fraud_detection_router
    from entity_matching.router import router as entity_matching_router

    app.include_router(change_detection_router)
    app.include_router(fraud_detection_router)
    app.include_router(entity_matching_router)
    print("[OK] Successfully mounted MLPart routers into Unified AI & ML Suite on port 8000.")
except Exception as e:
    print(f"Warning: Could not mount MLPart routers: {e}")


@app.get("/")
def health():
    return {
        "status": "ok",
        "service": "BhoomiGrid Unified AI & ML Suite",
        "features": ["assistant", "change-detection", "fraud-detection", "entity-matching"],
    }