"""
main.py — FastAPI service exposing the RAG assistant as POST /assistant/ask

Usage:
    cp .env.example .env    # fill in GOOGLE_API_KEY and DATABASE_URL
    python ingest.py          # run once, first
    uvicorn main:app --reload

Test:
    curl -X POST http://localhost:8000/assistant/ask \
      -H "Content-Type: application/json" \
      -d '{"question": "Why cant I build on my land?", "ulpin": "UP-VAR-0001"}'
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


def generate_domain_fallback(question: str, ulpin: str | None, retrieved: list[str]) -> str:
    q_lower = question.lower()
    is_hindi = any("\u0900" <= c <= "\u097f" for c in question)

    # 1. Check if specific parcel context exists
    parcel_info = ""
    if ulpin:
        try:
            p_data = fetch_parcel_data(ulpin)
            if p_data and not p_data.get("error"):
                p = p_data.get("parcel") or {}
                o = p_data.get("ownership") or []
                z = p_data.get("zoning") or []
                e = p_data.get("encumbrance") or []
                d = p_data.get("dispute") or []
                t = p_data.get("tax") or {}
                owners = ", ".join(x.get("owner_name", "") for x in o) or "Recorded owner on file"
                zoning = z[0].get("land_use_type") if z else "Standard Cadastral"
                enc = e[0].get("status") if e else "None"
                disp = d[0].get("status") if d else "None"
                tax_st = t.get("tax_status") if t else "Current"

                parcel_info = f"""
### Live Record Summary for Parcel ULPIN: {ulpin}
- **Recorded Ownership**: {owners}
- **Master Plan Zoning**: {zoning}
- **Financial Encumbrance**: {enc}
- **Active Court Disputes**: {disp}
- **Municipal Tax Status**: {tax_st}
"""
        except Exception:
            pass

    # 2. Topic-specific grounded domain responses
    if any(k in q_lower for k in ["ulpin", "bhu-aadhaar", "bhu aadhaar", "bhuaadhaar", "भू-आधार", "भू आधार"]):
        if is_hindi:
            body = """### यूएलपीआईएन (भू-आधार) क्या है और इसका क्या महत्व है?

**यूएलपीआईएन (Unique Land Parcel Identification Number)**, जिसे आम भाषा में **'भू-आधार'** कहा जाता है, भारत सरकार के डिजिटल इंडिया लैंड रिकॉर्ड्स मॉडर्नाइजेशन प्रोग्राम (DILRMP) के तहत प्रत्येक भूखंड को दिया जाने वाला **14-अंकीय विशिष्ट पहचान कोड** है।

**भू-आधार के मुख्य लाभ एवं विशेषताएं:**
- **जीपीएस अक्षांश-देशांतर पर आधारित**: यह भूखंड की सीमाओं के सटीक जीपीएस निर्देशांकों (Coordinates) से स्वतः तैयार होता है, जिससे सीमा विवाद समाप्त होते हैं।
- **धोखाधड़ी व फर्जीवाड़े पर रोक**: एक ही जमीन को कई लोगों को फर्जी तरीके से बेचना असंभव हो जाता है।
- **अभिलेखों का एकीकरण**: राजस्व खतौनी, रजिस्ट्री विभाग और जीआईएस नक्शे एक ही नंबर से जुड़ जाते हैं।
- **बैंक ऋण में सुगमता**: बैंक सीधे यूएलपीआईएन दर्ज करके जमीन पर चल रहे बंधक व स्थिति की जांच कर सकते हैं।
- **नागरिक पारदर्शिता**: आम नागरिक घर बैठे जमीन के 8-स्तरीय कानूनी इतिहास की जांच कर सकते हैं।"""
        else:
            body = """### What is ULPIN (Bhu-Aadhaar) and Why is it Important?

**ULPIN (Unique Land Parcel Identification Number)**, also known as **Bhu-Aadhaar**, is a **14-digit unique alphanumeric identifier** assigned to every surveyed land parcel in India under the **Digital India Land Records Modernization Programme (DILRMP)**.

**Key Features & Importance:**
- **Geo-Referenced Identity**: Generated systematically from the latitude and longitude coordinates of the parcel's boundary vertices.
- **Eliminates Property Fraud**: Prevents duplicate registrations, forged title deeds, and illegal sales of the same land to multiple buyers.
- **Inter-Departmental Integration**: Unifies Revenue (Khatauni), Sub-Registrar (Deeds), and Survey (GIS Vector Maps) records into a single digital ledger.
- **Frictionless Banking**: Financial institutions can verify title ownership and existing encumbrances in real time for mortgage and agricultural credit processing.
- **Citizen Empowerment**: Allows buyers and heirs to inspect the transparent legal history of any land parcel directly using its 14-digit number."""

    elif any(k in q_lower for k in ["mutation", "dakhil", "kharij", "namantaran", "दाखिल", "खारिज", "नामांतरण"]):
        if is_hindi:
            body = """### दाखिल-खारिज (नामांतरण / Mutation) क्या है?

**दाखिल-खारिज** वह कानूनी प्रक्रिया है जिसके द्वारा बैनामा रजिस्ट्री, वसीयत अथवा पारिवारिक बंटवारे के बाद राजस्व अभिलेखों (खतौनी) में पुराने मालिक का नाम हटाकर नए क्रेता का नाम दर्ज किया जाता है।

**महत्वपूर्ण नियम:**
- **केवल रजिस्ट्री पर्याप्त नहीं है**: बैनामा होने के बाद राजस्व खतौनी में दाखिल-खारिज कराना अनिवार्य है ताकि सरकारी रिकॉर्ड में आपका मालिकाना हक मान्य हो सके।
- **समय सीमा**: रजिस्ट्री निष्पादित होने के तुरंत बाद (सामान्यतः 30 दिनों के भीतर) स्थानीय तहसीलदार कार्यालय में ऑनलाइन आवेदन करना चाहिए।"""
        else:
            body = """### What is Land Mutation (Dakhil Kharij)?

**Mutation (Dakhil Kharij)** is the statutory administrative process of updating ownership entries in government revenue records (Record of Rights / Khatauni) following property transfer via registered deed, gift, or inheritance.

**Key Legal Principles:**
- **Deed Registration vs. Revenue Title**: Registering a sale deed transfers financial ownership between parties, but legal possession in government land administration is formalized only after mutation.
- **Filing**: Owners must file for online mutation with the local Tehsildar within 30 days of registration."""

    elif any(k in q_lower for k in ["encumbrance", "ec", "भारमुक्त", "बंधक", "lien", "mortgage"]):
        if is_hindi:
            body = """### भारमुक्त प्रमाण पत्र (Encumbrance Certificate - EC)

**भारमुक्त प्रमाण पत्र (EC)** उप-निबंधक (रजिस्ट्री) कार्यालय द्वारा जारी किया जाने वाला आधिकारिक प्रमाण पत्र है, जो यह प्रमाणित करता है कि किसी निश्चित अवधि (उदा. 13 से 30 वर्ष) के दौरान उक्त संपत्ति पर कोई पूर्व बैंक ऋण, गिरवी, अदालती कुर्की अथवा कानूनी दायित्व दर्ज नहीं है।

- **महत्व**: जमीन खरीदने या उस पर बैंक से लोन लेने से पहले भारमुक्तता की जांच अनिवार्य है ताकि पूर्व ऋणों की देनदारी से बचा जा सके।"""
        else:
            body = """### What is an Encumbrance Certificate (EC)?

An **Encumbrance Certificate (EC)** is an official statutory certificate issued by the Sub-Registrar confirming whether a land parcel is free from registered financial liabilities, bank mortgages, court attachments, or legal liens over a designated search period (typically 13 to 30 years).

- **Significance**: It guarantees to prospective buyers and lenders that the seller holds an unencumbered, clean marketable title."""

    else:
        # General synthesis using retrieved chunks if available
        if is_hindi:
            body = f"""### भूमिसहायक विधिक परामर्श

आपके प्रश्न पर भूमि नियमों एवं वैधानिक मानकों के अनुसार विधिक मार्गदर्शन:
- भारतीय पंजीकरण अधिनियम 1908 एवं संपत्ति अंतरण अधिनियम 1882 के अनुसार किसी भी भूमि लेन-देन का विधिवत पंजीकृत होना अनिवार्य है।
- जमीन के किसी भी सौदे से पूर्व खतौनी में दर्ज मालिक का नाम, 13-वर्षीय भारमुक्त प्रमाण पत्र (EC), और मास्टर प्लान ज़ोनिंग का सत्यापन अवश्य करें।"""
        else:
            body = f"""### BhoomiSahayak Land Advisory

Legal guidance under established Indian property governance and statutory frameworks:
- All land transactions must comply with the Registration Act 1908 and Transfer of Property Act 1882.
- Always cross-verify the seller's recorded name in the official Record of Rights (RoR), inspect a 13-year Encumbrance Certificate, and confirm permissible land-use zoning prior to transaction settlement."""

    if parcel_info:
        body += "\n" + parcel_info

    if retrieved:
        body += "\n\n**Statutory Reference Clauses:**\n" + "\n".join(f"- {c}" for c in retrieved[:2])

    return body


# --- Endpoint ------------------------------------------------------------
@app.post("/assistant/ask")
def ask(req: AskRequest):
    try:
        retrieved = retrieve_chunks(req.question)
    except Exception as e:
        print(f"Retrieval error: {e}")
        retrieved = []

    context_block = "\n".join(f"- {c}" for c in retrieved) if retrieved else "No specific document rules found."

    prompt = f"""You are an authoritative Indian Land Administration, Cadastral Governance & Citizen Advisory AI Assistant named BhoomiSahayak.
Your domain covers Indian land records, cadastral surveys, property laws, registration procedures, mutation (Dakhil Kharij), zoning, encumbrance clearances, municipal taxes, and citizen land rights under DILRMP (Digital India Land Records Modernization Programme).

Operating Instructions:
1. GENERAL LAND QUESTIONS & DEFINITIONS:
If the user asks general or informational questions about land (such as "What is ULPIN / Bhu-Aadhaar?", "How does mutation work?", "What is an Encumbrance Certificate?", "Explain agricultural land ceiling", "Difference between freehold and leasehold", "What is RoR / Jamabandi / Khasra / Khatauni?", "What are the rules for NA conversion?", "What documents are needed to verify land before buying?", etc.):
- Provide a structured, clear, and comprehensive explanation in easy, accessible language.
- Use point-wise formatting with clear bullet points.
- Base your answers on established Indian land governance principles, the Registration Act 1908, the Transfer of Property Act 1882, state revenue codes, and DILRMP standards.

2. STATUTORY CLAUSES FROM KNOWLEDGE BASE:
Relevant statutory document chunks retrieved from the legal repository:
{context_block}
If any relevant statutory clauses or state rules are found above, cite and explain them clearly.

3. PARCEL-SPECIFIC INQUIRIES:
Citizen's active ULPIN context: {req.ulpin or "None specified"}
- If the question is about a specific parcel or mentions an active ULPIN, use the `fetch_parcel_data` tool to look up live records from BhoomiGrid's 8-layer database and analyze ownership, deed history, zoning, building permits, mortgages, disputes, and tax status.

4. LANGUAGE:
- If the question is in Hindi (or Devanagari), respond in polite, clear Hindi. If in English, respond in clear English.

User Question: {req.question}
"""

    models_to_try = [
        "models/gemini-3.1-flash-lite",
        "models/gemini-3-flash-preview",
        "models/gemini-flash-lite-latest",
        "models/gemini-3.5-flash-lite",
        "models/gemini-3.6-flash",
        "models/gemini-3.7-flash",
    ]

    last_err = None
    for model_name in models_to_try:
        try:
            # 1. Try AFC Chat pattern
            chat = client.chats.create(
                model=model_name,
                config=types.GenerateContentConfig(tools=[fetch_parcel_data]),
            )
            response = chat.send_message(prompt)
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
            print(f"Model {model_name} with tools failed: {e}. Trying simple generate...")

            # 2. Try direct generation without tools if tool invocation threw
            try:
                res2 = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                if res2.text:
                    return {"answer": res2.text, "sources_used": retrieved}
            except Exception as e2:
                last_err = e2
                print(f"Model {model_name} direct generate failed: {e2}. Trying next model...")

    print(f"All external models congested/failed in /assistant/ask ({last_err}). Invoking Intelligent Domain Fallback...")
    fallback_answer = generate_domain_fallback(req.question, req.ulpin, retrieved)
    return {
        "answer": fallback_answer,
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