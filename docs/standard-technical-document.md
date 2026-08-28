# BhoomiGrid — Standard Technical Document

## 1. System Architecture
```
frontend/  → Next.js (React), MapLibre GL for GIS visualization
backend/   → Node.js + Express REST API, JWT auth, RBAC
ml-service/→ (Phase 3, not yet built) separate FastAPI/Python service for AI/ML features
Database   → PostgreSQL + PostGIS (spatial data + relational land records)
```
- Frontend never talks to the database directly — only through the backend REST API.
- `ml-service` is architected as an independent service the backend will call over HTTP,
  so it can be developed/deployed/scaled separately (Phase 3).
- Full endpoint list: see `docs/openapi.yaml`.

## 2. Data Schema & Standards
BhoomiGrid uses a single **canonical schema** (Parcel, RoR, Registration, Zoning,
Building Permission, Tax) that every state's data is normalized into, regardless of
source format. Full canonical field definitions and worked mapping examples (Uttar
Pradesh, Tamil Nadu) are in `docs/metadata-mapping.md`.

Core identifier: **ULPIN** — every record across every layer links back to a parcel via
ULPIN (or the state's ID mapped to ULPIN, as with TN's `patta_number`).

## 3. API Standards
REST, JSON over HTTPS, JWT Bearer auth. Full OpenAPI 3.0 spec: `docs/openapi.yaml`.
Conventions:
- Resource-based URLs (`/parcels`, `/requests`), plural nouns
- Auth via `Authorization: Bearer <token>` header
- Role checks enforced server-side (middleware), never trusted from client
- Errors returned as `{ "error": "message" }` with appropriate HTTP status codes

## 4. Interoperability Standards
- New states are onboarded via a **mapping-layer transform** (raw state format →
  canonical schema) at ingestion time, not by changing the API or database schema.
  See `docs/metadata-mapping.md` for the live UP + TN example.
- Units are always normalized (area → sq. metres, currency → INR) at ingestion.
- Geometry is always normalized to WGS84 (EPSG:4326) GeoJSON/PostGIS.

## 5. GIS Standards
- **CRS:** WGS84 (EPSG:4326) for storage and API responses; PostGIS `GEOMETRY(Polygon, 4326)`
- **Format:** GeoJSON over the API (`/api/parcels/geojson`); PostGIS native storage internally
- **Rendering:** MapLibre GL (vector-tile capable, no vendor lock-in), OSM raster basemap for
  the prototype — swappable for an official basemap (e.g. Bhuvan/Survey of India) later
- **Parcel identification on map:** click → ULPIN → fetch full detail via `/api/parcels/{ulpin}`

## 6. Security Framework
- Passwords hashed with bcrypt, never stored/logged in plaintext
- JWT-based auth, 7-day expiry, secret via environment variable (never committed)
- RBAC middleware (`requireAuth`, `requireRole`) enforced on every write and on all
  official/admin-only reads (requests list, audit log, analytics)
- All state-changing actions on service requests are written to `audit_log` (who, what,
  when) — non-repudiation for department actions
- **Planned (currently paused pending direction):** stronger citizen identity verification,
  and separate login entry points for officials/admins instead of a shared signup form

## 7. UI/UX Guidelines
- **Roles get distinct views**, not just permissions: citizens see search/map/dashboard;
  officials/admins see analytics + request queue + audit log on the same `/dashboard` route,
  branched by role
- **Color palette:** primary `#0f4c3a` (deep green — governance/trust), background `#f5f6f8`,
  cards white with subtle shadow — kept deliberately restrained/institutional rather than
  consumer-app bright, per the govt-platform context
- **Layout:** single shared `Navbar`, `.container` max-width 1100px, `.card` component reused
  across parcel results, requests, and audit entries for visual consistency
- Map and list search results stay in sync (same query drives both)

## 8. Deployment & Scalability Considerations
- Each service (frontend, backend, and later ml-service) is independently deployable —
  no shared runtime, communicate only over HTTP
- Environment-based config (`.env`) — no secrets or DB URLs hardcoded
- Stateless backend (JWT, no server-side sessions) → horizontally scalable behind a load
  balancer without sticky sessions
- Database is the only stateful component — PostGIS scales via read replicas / partitioning
  by state or district as data volume grows
- Prototype run: Docker Compose (frontend + backend + Postgres/PostGIS) for local/demo use;
  production path would move to managed Postgres + containerized services on any cloud

## 9. Status
Phase 1 (website) and Phase 2 (interoperability & standards) functionally complete as of
this document. Phase 3 (ml-service) and the auth hardening noted in Section 6 are next.
