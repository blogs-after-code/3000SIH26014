# Land Stack — PRD (SIH 2026)

> Phase 1 focus: website only — `frontend`, `backend`, `docs`. `ml-service` is deferred to a later phase.

## 1. Problem
Land governance in India is fragmented across departments: cadastral maps, Record of Rights (RoR), registration, master plans, building permissions, taxation, and utility data all live in disconnected systems. This causes duplication, inconsistent records, delayed ownership info, and poor citizen experience. Land is a state subject, so formats/terminology/workflows vary by state.

## 2. Goal
Build a scalable prototype of **Land Stack**: a parcel-centric, GIS-based digital platform that unifies land datasets into one interoperable framework — usable across states despite format differences.

## 3. Core Concept — Layered Data Model
- **Base layer:** georeferenced cadastral maps, parcel boundaries, unique parcel ID (ULPIN)
- **Essential layers:** RoR, registration data, master plans, building permissions, encumbrance/mortgage, land use/zoning
- **Use-case layers:** utility infra, property tax, valuation, environmental/restriction zones

Every parcel is uniquely identified (ULPIN) and linked across all layers.

## 4. Key Features (Prototype Scope)
- GIS parcel visualization & search (map + attribute lookup)
- Role-based dashboards (govt/dept admin, citizen)
- Ownership verification & transaction status tracking
- Citizen service requests (mutation, certificates, etc.)
- Cross-department interoperability via open APIs, standard metadata
- Auth: secure login, role-based access control, audit trails
- AI/ML add-on (Phase 3, separate service): e.g. satellite-based land-use change detection, or predictive/decision-support analytics

## 5. Users & Core Flows
- **Citizen**
  - Search a parcel (by ULPIN or map click) → view ownership, RoR, zoning, tax status
  - Raise a service request (e.g. mutation, ownership certificate) → track status
  - View own linked parcels on a personal dashboard
- **Department official** (e.g. Revenue, Registration, Planning)
  - Log in to a role-scoped dashboard → see only records for their layer
  - Approve/reject pending requests → update record → action logged to audit trail
- **Admin**
  - Cross-department view of all parcels/layers
  - Audit trail viewer, basic analytics (requests per district, pending vs resolved)

## 6. Data Model (core entities)
- `Parcel` — ULPIN (PK), geometry (GeoJSON/PostGIS), district, state, area
- `RoR` (Record of Rights) — parcel_id (FK), owner_name(s), ownership_type, share
- `Registration` — parcel_id (FK), transaction_type, date, parties, doc_ref
- `ZoningInfo` — parcel_id (FK), land_use_type, master_plan_ref
- `BuildingPermission` — parcel_id (FK), status, approval_date, doc_ref
- `TaxRecord` — parcel_id (FK), assessed_value, tax_status, last_paid
- `ServiceRequest` — id, parcel_id (FK), citizen_id (FK), type, status, timestamps
- `User` — id, role (citizen/official/admin), department (nullable), auth fields
- `AuditLog` — id, user_id (FK), action, target_record, timestamp

## 7. Website Feature List (frontend + backend, Phase 1)
- **Public/citizen side:** landing page, parcel search page, parcel detail page (map + layered info tabs), login/signup, citizen dashboard, service request form, request status tracker
- **Official/admin side:** login, role-based dashboard, records list/edit for own layer, request approval queue, audit log viewer, basic analytics page
- **Backend:** REST API for parcels/RoR/registration/zoning/tax/requests, auth (JWT) + RBAC middleware, audit logging on every write, seed script for mock data

## 6. Proposed Architecture
- **frontend/** — Next.js/React + a map library (MapLibre GL / Leaflet) for GIS visualization, role-based UI
- **backend/** — REST/GraphQL API (FastAPI/Node), auth, RBAC, business logic, orchestrates DB + ML service
- **ml-service/** — separate service for AI/ML tasks (change detection, predictions), exposes its own API, called by backend

This 3-folder split is fine and is actually the recommended structure here — keeping `ml-service` separate from `backend` is good because:
- ML deps (geospatial/CV/ML libraries) are heavy and different from backend deps → isolate envs
- Can scale/deploy independently, swap models without touching core API
- Judges can see clean separation of concerns

Suggested layout inside each:
```
land-stack/
├── frontend/         (Next.js app)
├── backend/          (API server, DB models, auth, RBAC)
├── ml-service/       (ML inference API, models, notebooks)
├── docs/             (PRD, architecture, API standards doc)
└── docker-compose.yml
```
Add a `docs/` folder at root for the PRD + the Standard Technical Document SIH asks for (API standards, schemas, architecture, security, UI/UX, deployment).

## 7. Data
Use mock/sample datasets for cadastral maps + RoR + registration for 1–2 sample districts (GeoJSON for parcels, JSON/Postgres for records) — real integration isn't feasible for a prototype.

## 8. Tech Stack (suggested)
- DB: PostgreSQL + PostGIS
- Tiles: pg_tileserv or Martin
- Backend: FastAPI (Python) or Node/Express
- Frontend: Next.js + MapLibre GL
- Auth: OAuth2/JWT
- ML: Python (scikit-learn/PyTorch depending on use case), separate FastAPI service
- Containerized via Docker Compose

## 9. Phased Plan

### Phase 1 — Website (frontend + backend + docs) ← current focus
1. **Setup:** repo structure, Postgres + PostGIS running (Docker), backend project scaffold (FastAPI/Node), frontend scaffold (Next.js), `docs/` with this PRD
2. **Data layer:** define schema (Sec. 6), migrations, seed script with mock parcels for 1 sample district (GeoJSON + fake RoR/registration/zoning/tax records)
3. **Backend core:** CRUD APIs for Parcel/RoR/Registration/Zoning/Tax, parcel search endpoint (by ULPIN + bbox/map query)
4. **Auth & RBAC:** signup/login (JWT), role field (citizen/official/admin), middleware to scope data access by role
5. **Frontend — citizen side:** landing page, map + search page (MapLibre/Leaflet), parcel detail page pulling all layers, login/signup pages, citizen dashboard
6. **Service requests:** backend endpoints (create/list/update status) + audit log on status change; frontend request form + status tracker
7. **Frontend — official/admin side:** role-scoped dashboard, records table (view/edit own layer), request approval queue, audit log viewer
8. **Polish:** basic analytics page (counts by status/district), error states, responsive check, deploy (even just locally/Docker Compose) for demo

### Phase 2 — Interoperability & Standards
- Standardize API contracts (OpenAPI spec), metadata schema doc
- Add a second mock district/state with different field names → prove interoperability
- Write the Standard Technical Document (API standards, data schemas, architecture, security, UI/UX, deployment) — goes in `docs/`

### Phase 3 — ML Service
- Spin up `ml-service/` as its own FastAPI app
- Pick ONE feature: satellite change-detection (land-use) or a simple predictive/decision-support model on the mock data
- Backend calls `ml-service` API, surfaces result on a dashboard widget

### Phase 4 — Demo Polish
- Seed a convincing demo dataset/story, walkthrough script, deployment for judges, README + architecture diagram

## 10. Success Criteria for Demo
- Search a parcel → see linked RoR, ownership, zoning on map
- Citizen raises a service request → status visible to dept + citizen
- One working AI/ML feature (even if on synthetic data)
- Clean API boundaries between the 3 services

## 11. Out of Scope (for prototype)
- Real government data integration
- Full legal/authentication compliance
- Nationwide scale — 1–2 sample districts is enough
