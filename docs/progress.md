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

### In progress / next up
1. **Better auth (current task):** generic signup/login isn't good enough for a SIH demo. Need:
   - Citizen login restricted to "real" citizens somehow (e.g. verify against a mock Aadhaar/ID
     number list, or an OTP-style flow — needs a decision on approach for a prototype)
   - Separate login entry points/flows for **officials** and **admin** (not just a role dropdown
     on one signup form) — likely pre-seeded official/admin accounts per department, not public
     signup
2. Parcel map view (MapLibre) on the search page
3. Official/admin dashboard: approve/reject requests, audit log viewer, basic analytics

## Known gotchas
- `mkdir -p` brace expansion (`{a,b,c}`) doesn't expand properly in Claude's sandbox — can leave
  a stray literal folder. Harmless, just delete it if seen.
- `psql` isn't on Windows PATH by default — use pgAdmin's Query Tool instead of terminal for
  running `.sql` files.

## How to hand this off (new Claude account / new chat)
1. Ask Claude to zip the current project state and give it to you
2. Upload the zip + this `PROGRESS.md` to the new chat
3. Say "continue this project, here's where we left off"