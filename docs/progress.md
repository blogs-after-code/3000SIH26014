# Land Stack — Progress

Project: Land Stack (SIH 2026 problem statement)
Stack: Next.js frontend, Express backend, PostgreSQL + PostGIS
Approach: phase-wise build. Phase 1 = website only (frontend/backend/docs). ml-service deferred.

## Phase 1 — Website: status

### Done
- **Backend (Express):** auth (signup/login/JWT), RBAC middleware, parcel search + detail API,
  service requests API (create/list/approve), audit log, `schema.sql`, `seed.js` with mock
  Varanasi parcels (RoR, zoning, tax)
- **Frontend (Next.js):** landing page, parcel search, parcel detail (RoR/zoning/tax), signup,
  login, citizen dashboard (my requests)
- **Local setup verified end-to-end:** Postgres + PostGIS installed, `land_stack` db created,
  schema run via pgAdmin Query Tool, backend running on :5000, frontend on :3000. Search →
  parcel detail → signup/login → dashboard all tested and working.

### Done (this session)
- **Parcel map view (MapLibre)** added to the search page:
  - New backend endpoint `GET /api/parcels/geojson` (same `?query=` filter as the existing
    search) returns parcels as a GeoJSON `FeatureCollection` using PostGIS's `ST_AsGeoJSON`.
  - New `frontend/components/ParcelMap.js` renders parcel polygons on a MapLibre map
    (free OSM raster basemap, no API key). Auto-fits to the visible parcels; clicking a
    parcel navigates to its `/parcel/[ulpin]` detail page, same as the list below it.
  - Wired into `pages/search.js`, above the results list — map and list share the same
    search query.
  - No auth/schema/DB changes — this only reads from the existing `parcels` table.

### Explicitly on hold
- Better auth / identity verification (Aadhaar, OTP, separate official/admin login
  portals, etc.) is **paused** — do not resume this without an explicit go-ahead.
  Current auth is still the original generic signup/login with a role dropdown.

### Done (this session)
- **Official/admin dashboard**, built on top of Phase 1's existing request/audit backend:
  - New `GET /api/audit-log` (official/admin only) — recent audit log entries joined with
    the acting user's name/role.
  - New `GET /api/analytics/summary` (official/admin only) — request counts by status,
    total parcels, tax paid vs pending.
  - `dashboard.js` now branches by role: citizens see the same "my requests" view as
    before (unchanged); officials/admins instead see an analytics summary, the full
    service-requests list with a status dropdown per row (pending/approved/rejected/
    resolved — reuses the existing `PATCH /api/requests/:id/status`, which already writes
    to `audit_log`), and the audit log underneath.
  - Test with an official or admin account created via the existing signup form's role
    dropdown (auth is still the original generic signup/login, untouched).

### Explicitly on hold
- Better auth / identity verification (Aadhaar, OTP, separate official/admin login
  portals, etc.) is **paused** — do not resume this without an explicit go-ahead.
  Current auth is still the original generic signup/login with a role dropdown.

### Done (this session)
- **Citizen service request form** on the parcel detail page (`/parcel/[ulpin]`), closing
  the gap noted last session:
  - Uses the existing `POST /api/requests` endpoint from Phase 1 — no backend changes.
  - Logged-in citizens get a type dropdown (Mutation, Ownership Certificate, Land Use
    Certificate, Tax Clearance Certificate) + submit; on success it confirms and links to
    `/dashboard` to track status.
  - Logged-out visitors see a prompt to log in instead of the form.
  - Officials/admins don't see this section (it's citizen-facing only) — no functional
    change for them.
- Phase 1 website feature set is now functionally end-to-end: search → map → parcel
  detail → raise a service request → citizen dashboard tracks it → staff dashboard
  approves/rejects/resolves it → audit log records the change.

### Explicitly on hold
- Better auth / identity verification (Aadhaar, OTP, separate official/admin login
  portals, etc.) is **paused** — do not resume this without an explicit go-ahead.
  Current auth is still the original generic signup/login with a role dropdown.

### In progress / next up (superseded — see below for current state)

## Design pass — SIH-reference-inspired restructure (this session)
Reference: a past SIH-winning team's landing page (SatyaSetu, credential verification
platform) was provided as a design reference. Rather than cloning its dark neon-teal
fintech look, kept the "cadastral survey" identity already established (parchment/ink/
marigold, corner-tick cards, monospace for ULPINs/codes) since it fits a government
land-records product better — but borrowed the **structure and credibility details**:

- **New `components/GovBar.js`** — a real, functional Government of India accessibility
  bar (not decorative): flag + dept name, working font-size controls (A-/A/A+, persisted
  to localStorage, scales the whole page via a CSS var), a high-contrast mode toggle
  (swaps the palette to black/white/yellow via an `html.high-contrast` class), a language
  indicator, and a dismiss button. Wired into `pages/_app.js` so it's on every page.
- **New `components/Footer.js`** — link columns (Platform/Resources), bottom bar
  (Privacy/Terms/Accessibility/copyright), brand wordmark. Also global via `_app.js`.
- **`pages/index.js` fully restructured** into a narrative: hero → problem statement
  (fragmented records across departments) → 3-step solution → canonical schema layers
  (kept from before) → ecosystem diagram (Citizens/Officials/Departments converging on
  the Land Stack layer) → honest capability stats (not invented growth numbers — things
  like "2 states normalized", "100% of status changes audited") → 3 before/after case
  studies (Mutation, Ownership Verification, Tax Clearance) → how-it-works steps →
  "Built on Open Standards" section that's honestly tied to the real architecture
  (PostGIS, RBAC, audit trail, UP+TN interoperability — not aspirational claims) → CTA.
- **`components/Navbar.js`** restored to be auth-aware (shows logged-in name/role +
  logout, Sign Up button when logged out) — purely presentational, no auth logic touched.
- **`pages/login.js` / `pages/signup.js`** rebuilt with a two-panel layout (dark info
  panel + form) — auth calls (`/auth/login`, `/auth/signup`) completely unchanged.
- **`pages/search.js`** — page header, disabled-while-searching button state, clearer
  empty-result and error messaging.
- **`pages/parcel/[ulpin].js`** — layer cards now labeled (Essential Layer / Use-Case
  Layer) consistent with the landing page's schema section; added 404 "not found" and
  load-error states. Service request form logic unchanged.
- **`pages/dashboard.js`** — citizen and staff views restyled with the design system's
  `impact-stats` and `badge` components instead of ad hoc inline styles; logic unchanged.
- **`styles/globals.css`** — added gov-bar styles, high-contrast overrides, and new
  section classes (problem block, solution steps, ecosystem diagram, impact stats,
  before/after cards, workflow steps, standards grid, CTA banner, footer, auth-shell,
  responsive rules for all of the above).
- **No backend, schema, or auth changes** — this is a frontend-only visual/structural
  pass, per explicit instruction that auth stays on hold.

### In progress / next up
- Visual/structural pass is done across landing, login, signup, search, parcel detail,
  and dashboard. Not yet touched: no dedicated design pass on the map's basemap styling
  beyond parcel-polygon colors (still plain OSM raster tiles).
- Auth/identity verification remains explicitly paused — do not resume without a direct
  go-ahead.
- Phase 3 (`ml-service`) not started — deferred per original plan.


## Known gotchas
- `mkdir -p` brace expansion (`{a,b,c}`) doesn't expand properly in Claude's sandbox — can leave
  a stray literal folder. Harmless, just delete it if seen.
- `psql` isn't on Windows PATH by default — use pgAdmin's Query Tool instead of terminal for
  running `.sql` files.

## How to hand this off (new Claude account / new chat)
1. Ask Claude to zip the current project state and give it to you
2. Upload the zip + this `PROGRESS.md` to the new chat
3. Say "continue this project, here's where we left off"