# Land Stack — Progress

Project: Land Stack (SIH 2026 problem statement)
Stack: Next.js frontend, Express backend, PostgreSQL + PostGIS
Approach: phase-wise build. Phase 1 = website only (frontend/backend/docs). ml-service deferred.

## Phase 1 — Website: status

### Done
- **Backend (Express):** auth (signup/login/JWT), RBAC middleware, parcel search + detail
  API, parcel geojson endpoint (`/api/parcels/geojson`, powers the map view), service
  requests API (create/list/approve), audit log endpoint, analytics summary endpoint,
  `schema.sql`, `seed.js` with mock Varanasi parcels (RoR, zoning, tax)
- **Frontend (Next.js):**
  - Landing page, signup, login, citizen dashboard, official/admin dashboard
  - Parcel search page with a MapLibre map view (parcel polygons, click-through to detail)
  - Parcel detail page (RoR/zoning/tax layers) with a citizen-facing service request form
  - Government of India accessibility bar (working font-size + high-contrast controls)
    and site footer, both global via `_app.js`
  - Full visual/structural design pass (see "Design pass" below) — landing page
    restructured into a problem → solution → ecosystem → stats → case studies →
    how-it-works → standards narrative; login/signup/search/parcel/dashboard restyled
    to match
- **Local setup verified end-to-end:** Postgres + PostGIS installed, `land_stack` db
  created, schema run via pgAdmin Query Tool, backend running on :5000, frontend on
  :3000. Search → parcel detail → signup/login → dashboard all tested and working.

### Explicitly on hold
- Better auth / identity verification (Aadhaar, OTP, separate official/admin login
  portals, etc.) is **paused** — do not resume this without an explicit go-ahead.
  Current auth is still the original generic signup/login with a role dropdown.

### Design pass — SIH-reference-inspired restructure (most recent session)
Reference: a past SIH-winning team's landing page (SatyaSetu, a credential verification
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
  → ecosystem diagram (Citizens/Officials/Departments converging on the Land Stack
  layer) → honest capability stats (not invented growth numbers — things like "2 states
  normalized", "100% of status changes audited") → 3 before/after case studies
  (Mutation, Ownership Verification, Tax Clearance) → how-it-works steps → "Built on
  Open Standards" section honestly tied to the real architecture (PostGIS, RBAC, audit
  trail, UP+TN interoperability — not aspirational claims) → CTA.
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
- **No backend, schema, or auth changes** — this was a frontend-only visual/structural
  pass, per explicit instruction that auth stays on hold.

### Feature history (chronological, for reference)
1. Parcel map view (MapLibre) added to search — new `GET /api/parcels/geojson` endpoint,
   `components/ParcelMap.js`, wired into `pages/search.js`.
2. Official/admin dashboard — new `GET /api/audit-log` and `GET /api/analytics/summary`
   endpoints; `dashboard.js` branches by role (citizen vs. official/admin).
3. Citizen service request form added to the parcel detail page, using the existing
   `POST /api/requests` endpoint — closed the gap where requests could be tracked but
   not created from the UI.
4. Design pass described above.

### In progress / next up
- No outstanding Phase 1 gaps identified. The map's basemap is still plain OSM raster
  tiles (only the parcel-polygon colors were retheme'd) — a further design pass there
  is optional, not required.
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
2. Upload the zip + this `progress.md` to the new chat
3. Say "continue this project, here's where we left off"
