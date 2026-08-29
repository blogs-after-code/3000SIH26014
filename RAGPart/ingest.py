"""
ingest.py — chunk sample land documents, embed via Gemini, and store the
embeddings in a pgvector table inside BhoomiGrid's OWN Postgres database
(the same one backend/src/config/db.js connects to).

Prerequisite: the `vector` extension must be available on your Postgres
instance. Most managed providers (Supabase, Neon, Render, Railway) support it
out of the box — just needs CREATE EXTENSION, which this script does for you
if your DB user has permission. If you're self-hosting Postgres, you may need
to install the pgvector extension on the server first (e.g. the
`pgvector/pgvector` Docker image, or `apt install postgresql-XX-pgvector`).

Usage:
    cp .env.example .env    # fill in GOOGLE_API_KEY and DATABASE_URL
    python ingest.py
"""
import os
import psycopg2
from pgvector.psycopg2 import register_vector
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()  # reads RAGPart/.env — see .env.example

GOOGLE_API_KEY = os.environ.get("GOOGLE_API_KEY")
DATABASE_URL = os.environ.get("DATABASE_URL")
if not GOOGLE_API_KEY:
    raise SystemExit("Set GOOGLE_API_KEY first")
if not DATABASE_URL:
    raise SystemExit("Set DATABASE_URL (same value your backend/src/config/db.js uses)")

client = genai.Client(api_key=GOOGLE_API_KEY)

EMBEDDING_DIM = 768  # text-embedding-004's output size — must match the table below

# --- Sample documents — swap these for your real land act / FAQ text -------
SAMPLE_DOCS = [
    {
        "id": "zoning_rule_1",
        "text": (
            "Zone B (Agricultural) parcels are reserved for farming and allied "
            "activities. Residential or commercial construction is not permitted "
            "on Zone B land unless the zoning is formally changed through the "
            "Master Plan amendment process."
        ),
    },
    {
        "id": "mutation_procedure_1",
        "text": (
            "To mutate a land record after a sale, the buyer must submit the "
            "registered sale deed, the seller's NOC, and the latest property tax "
            "receipt to the local Tehsildar office. Mutation is typically "
            "processed within 30 working days."
        ),
    },
    {
        "id": "encumbrance_rule_1",
        "text": (
            "A parcel with an active loan or mortgage recorded against it "
            "carries an encumbrance flag. Such parcels cannot be legally resold "
            "until the encumbrance is cleared or the lender issues a No "
            "Objection Certificate."
        ),
    },
]


def chunk_text(text: str, max_chars: int = 400) -> list[str]:
    """Very simple sentence-based chunker. Fine for hackathon-sized corpora;
    swap for a proper text splitter (e.g. langchain's) if your docs get long."""
    sentences = text.split(". ")
    chunks, current = [], ""
    for s in sentences:
        if len(current) + len(s) < max_chars:
            current += s + ". "
        else:
            chunks.append(current.strip())
            current = s + ". "
    if current:
        chunks.append(current.strip())
    return chunks


def embed(texts: list[str]) -> list[list[float]]:
    result = client.models.embed_content(
        model="models/gemini-embedding-001",
        contents=texts,
        config=types.EmbedContentConfig(output_dimensionality=768),
    )
    return [e.values for e in result.embeddings]


def setup_table(conn):
    with conn.cursor() as cur:
        cur.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS land_docs (
                id TEXT PRIMARY KEY,
                content TEXT NOT NULL,
                embedding VECTOR({EMBEDDING_DIM})
            );
            """
        )
    conn.commit()


def main():
    conn = psycopg2.connect(DATABASE_URL)
    setup_table(conn)
    register_vector(conn)

    all_ids, all_texts = [], []
    for doc in SAMPLE_DOCS:
        for i, chunk in enumerate(chunk_text(doc["text"])):
            all_ids.append(f"{doc['id']}_chunk{i}")
            all_texts.append(chunk)

    print(f"Embedding {len(all_texts)} chunks...")
    embeddings = embed(all_texts)

    with conn.cursor() as cur:
        for doc_id, text, emb in zip(all_ids, all_texts, embeddings):
            cur.execute(
                """
                INSERT INTO land_docs (id, content, embedding)
                VALUES (%s, %s, %s)
                ON CONFLICT (id) DO UPDATE
                    SET content = EXCLUDED.content, embedding = EXCLUDED.embedding;
                """,
                (doc_id, text, emb),
            )
    conn.commit()
    conn.close()
    print(f"Stored {len(all_texts)} chunks in the land_docs table (pgvector)")


if __name__ == "__main__":
    main()