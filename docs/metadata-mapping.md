# Land Stack — Metadata Mapping Schema

## Why this exists
Land is a state subject — every state names, structures, and units its land records
differently. Land Stack's API and UI work against one **canonical schema**. Each state's
raw source data is mapped into that canonical schema at ingestion time. This doc defines
the canonical fields and shows how a state's raw format maps onto them.

Anything downstream (API, frontend, analytics) only ever talks to the canonical fields —
it never needs to know a state's original field names.

## Canonical Schema (per layer)

### Parcel (base layer)
| Canonical field | Type | Notes |
|---|---|---|
| `ulpin` | string | Unique Land Parcel Identifier — common identifier across all states |
| `district` | string | |
| `state` | string | |
| `area_sqm` | number | Always normalized to square metres |
| `geom` | GeoJSON Polygon | Always normalized to WGS84 (EPSG:4326) |

### RoR (Record of Rights)
| Canonical field | Type | Notes |
|---|---|---|
| `owner_name` | string | |
| `ownership_type` | enum | `individual`, `joint`, `institutional`, `government` |
| `share` | string | e.g. `"100%"`, `"1/3"` |

### Registration
| Canonical field | Type | Notes |
|---|---|---|
| `transaction_type` | string | e.g. `sale`, `gift`, `inheritance` |
| `transaction_date` | date | ISO 8601 |
| `parties` | string | |
| `doc_ref` | string | State's original document/registration number, kept as-is |

### Zoning
| Canonical field | Type | Notes |
|---|---|---|
| `land_use_type` | enum | `residential`, `agricultural`, `commercial`, `industrial`, `mixed` |
| `master_plan_ref` | string | |

### Building Permission
| Canonical field | Type | Notes |
|---|---|---|
| `status` | enum | `approved`, `pending`, `not_applicable` |
| `approval_date` | date | ISO 8601 |
| `doc_ref` | string | Permit/approval number |

### Encumbrance
| Canonical field | Type | Notes |
|---|---|---|
| `status` | enum | `none`, `mortgaged` |
| `lender` | string | nullable |
| `details` | string | nullable |

### Dispute
| Canonical field | Type | Notes |
|---|---|---|
| `status` | enum | `none`, `active` |
| `case_ref` | string | Court/case reference, nullable |
| `details` | string | nullable |

### Utilities
| Canonical field | Type | Notes |
|---|---|---|
| `water` | boolean | |
| `electricity` | boolean | |
| `sewerage` | boolean | |

### Tax
| Canonical field | Type | Notes |
|---|---|---|
| `assessed_value` | number | Always normalized to INR |
| `tax_status` | enum | `paid`, `pending`, `overdue` |
| `last_paid` | date | ISO 8601 |

## State Mapping: Uttar Pradesh (Varanasi — current seed data)
UP's raw fields already match the canonical schema directly (chosen as the baseline for
Phase 1), so the mapping is 1:1 — no transformation needed.

| UP raw field | → Canonical field |
|---|---|
| `ulpin` | `ulpin` |
| `district` | `district` |
| `area` (sq.m) | `area_sqm` |
| `owner_name` | `owner_name` |
| `ownership_type` | `ownership_type` |
| `land_use_type` | `land_use_type` |
| `tax_status` | `tax_status` |

## State Mapping: Tamil Nadu (planned — Phase 2 interoperability proof)
Tamil Nadu's records use different terminology, a different area unit, and a different
ownership vocabulary — deliberately, to prove the platform can normalize non-uniform
state data:

| TN raw field | Raw value example | → Canonical field | Transform |
|---|---|---|---|
| `patta_number` | `TN-CHN-8821` | `ulpin` | Used directly as the parcel identifier |
| `taluk` | `Sholinganallur` | `district` | Renamed |
| `extent_in_cents` | `29.5` | `area_sqm` | Converted: 1 cent = 40.47 sqm |
| `patta_holder` | `Lakshmi Narayanan` | `owner_name` | Renamed |
| `patta_type` | `single` / `joint` | `ownership_type` | Mapped: `single`→`individual`, `joint`→`joint` |
| `land_classification` | `nanjai` (wet/agricultural) | `land_use_type` | Mapped: `nanjai`/`punjai`→`agricultural`, `natham`→`residential` |
| `kist_status` | `paid` / `arrears` | `tax_status` | Mapped: `arrears`→`overdue` |
| `doc_regn_type` / `doc_regn_no` | `sale_deed` / `TN-REG-...` | `registration.transaction_type` / `doc_ref` | Renamed |
| `planning_permit_status` | `granted` | `building.status` | Mapped: `granted`→`approved` |
| `loan_status` | `nil` / `active` | `encumbrance.status` | Mapped: `nil`→`none`, `active`→`mortgaged` |
| `litigation_status` | `nil` / `active` | `dispute.status` | Mapped: `nil`→`none`, `active`→`active` |
| `kudimaramathu_water` / `tangedco_power` / `ugd_sewerage` | booleans | `utilities.water` / `.electricity` / `.sewerage` | Renamed |

This mapping is implemented and live — `backend/src/config/seed-tn.js` runs raw TN-format
rows through this exact transform before insertion into the same canonical `parcels`,
`ror`, `registration`, `zoning_info`, `building_permissions`, `encumbrance`, `disputes`,
`utilities`, and `tax_records` tables UP already uses.

## Implementation note
Because the transform happens at ingestion (seed/import time), the API and database schema
themselves don't change — this keeps the interoperability proof isolated to a mapping layer,
not a rewrite of the existing Phase 1 backend.
