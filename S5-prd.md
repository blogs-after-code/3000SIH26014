# PRD: AI-Driven Scheme Matching for Marginalized Entrepreneurs
**SIH26092 | Ministry of Social Justice and Empowerment (MoSJE) | Department of Social Justice and Empowerment**

---

## 1. Problem Summary

SC beneficiaries eligible for concessional loans (up to 90% funding, 6.5–8% interest) can't easily tell which scheme fits them — Micro Finance (≤₹1.4L), Term Loan (≤₹50L), or Educational Loan — and struggle to find the right Channel Partner (SCA/PSB/RRB/NBFC-MFI) to route their application through. Result: misrouted applications, confusion, delayed disbursement.

## 2. Goal

Build a multi-lingual web platform that:
1. Recommends the correct scheme based on user profile
2. Calculates projected EMI for that scheme
3. Locates the nearest eligible, healthy (low-NPA) Channel Partner

## 3. Core Modules

| # | Module | What it does |
|---|--------|---------------|
| 1 | Smart Scheme Recommender | Input: project type, cost, income, education status → Output: best-fit scheme |
| 2 | Financial Calculator | Dynamic EMI calc using scheme limits, interest rate band, moratorium period |
| 3 | Partner Locator & Router | Map nearest eligible Channel Partner, filtered by fund-utilization/NPA health |
| 4 | Multi-lingual UI | At least Hindi + English; scalable to more |

## 4. Tech Stack (suggested)

- **Frontend:** React + Tailwind (fast to build, easy to make multi-lingual with i18next)
- **Backend:** Node.js/Express or Django (pick whichever your team is faster in)
- **Database:** PostgreSQL/MongoDB — stores scheme rules, partner data, user sessions
- **Recommender Engine:** Rule-based decision tree to start (explainable, fast to demo) → optional ML layer (classification model) if time allows
- **Maps:** Google Maps API / OpenStreetMap + Leaflet for partner locator
- **Hosting/Demo:** Vercel/Render for quick deployable demo link

> Rule-based first is important: judges can see *why* a recommendation was made, and it's far less risky to build under time pressure than a trained model with no real data.

## 5. Data You'll Need (mock where real data isn't public)

- Scheme rules: eligibility, loan caps, interest rate bands, moratorium — from public MoSJE/NBCFDC scheme documents
- Channel Partner list: sample of SCAs/PSBs/RRBs/NBFC-MFIs with location + a mock "health score" (NPA/fund utilization) since real NPA data won't be public — simulate this convincingly and say so openly in your pitch
- Sample user profiles for demo/testing

## 6. Team Split (2–3 people: you as FullStackWebDev + AI/ML teammates)

| Owner | Responsibility |
|---|---|
| **You (Fullstack)** | Frontend (React UI, multi-lingual), Backend (APIs, auth, DB schema), Partner Locator integration, EMI calculator logic, deployment |
| **AI/ML teammate(s)** | Design scheme-matching logic (rules first, ML stretch goal), define decision criteria/weights, prepare & clean scheme + partner datasets, validate recommender accuracy against test profiles |
| **Shared** | Pitch deck, demo script, UI/UX review |

## 7. Phase-Wise Plan

### Phase 1 — Setup & Research (Day 1)
- Finalize exact scheme rules (income slabs, loan types, rates) from official docs
- Set up repo, base React app, backend skeleton, DB schema
- Decide recommender logic structure (decision tree rules)
- **Deliverable:** Repo scaffolded, data schema finalized, rules documented

### Phase 2 — Core Build (Day 2–3)
- Build Scheme Recommender form + logic (rule engine)
- Build EMI Calculator (formula-driven, live-updating)
- Build Partner Locator (map + mock dataset + filtering by health score)
- Backend APIs connecting all three
- **Deliverable:** All 3 modules functional independently

### Phase 3 — Integration (Day 3–4)
- Connect frontend flows: profile input → recommendation → EMI calc → nearest partner, as one seamless journey
- Add multi-lingual toggle (Hindi/English minimum)
- Basic auth/session if needed for saving applications
- **Deliverable:** End-to-end working demo, single flow

### Phase 4 — Polish & Pitch Prep (Day 4–5)
- UI polish, responsive check, bug fixes
- Prepare pitch deck: problem → solution → live demo → impact
- Rehearse demo (have a backup video recording in case live demo fails)
- **Deliverable:** Polished demo + pitch deck ready

## 8. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Real NPA/partner data unavailable | Use clearly-labeled mock data; be upfront in pitch this is simulated, real version would pull from banking APIs |
| Scope creep (adding too many schemes/features) | Lock to 2–3 scheme types + 1 language pair for MVP; list rest as "future scope" |
| ML model adds risk with little payoff in short time | Default to rule-based recommender; only add ML if Phase 2 finishes early |
| Time lost on map API setup | Use Leaflet + OpenStreetMap (free, no API key friction) instead of Google Maps if approval/billing becomes a blocker |

## 9. Impact Pitch Angle

Frame it as: fewer misrouted applications → faster disbursement → real financial inclusion for a population that's eligible for help but currently can't navigate the system. Tie back directly to the stated impact goals (financial literacy + channel efficiency).