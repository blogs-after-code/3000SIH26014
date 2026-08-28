CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('citizen', 'official', 'admin')),
  department TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS parcels (
  ulpin TEXT PRIMARY KEY,
  district TEXT,
  state TEXT,
  area NUMERIC,
  geom GEOMETRY(Polygon, 4326)
);

CREATE TABLE IF NOT EXISTS ror (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  owner_name TEXT,
  ownership_type TEXT,
  share TEXT
);

CREATE TABLE IF NOT EXISTS registration (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  transaction_type TEXT,
  transaction_date DATE,
  parties TEXT,
  doc_ref TEXT
);

CREATE TABLE IF NOT EXISTS zoning_info (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  land_use_type TEXT,
  master_plan_ref TEXT
);

CREATE TABLE IF NOT EXISTS building_permissions (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  status TEXT,
  approval_date DATE,
  doc_ref TEXT
);

CREATE TABLE IF NOT EXISTS tax_records (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  assessed_value NUMERIC,
  tax_status TEXT,
  last_paid DATE
);

CREATE TABLE IF NOT EXISTS encumbrance (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  status TEXT,       -- 'none' or 'mortgaged'
  lender TEXT,
  details TEXT
);

CREATE TABLE IF NOT EXISTS disputes (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  status TEXT,        -- 'none' or 'active'
  case_ref TEXT,
  details TEXT
);

CREATE TABLE IF NOT EXISTS utilities (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  water BOOLEAN DEFAULT false,
  electricity BOOLEAN DEFAULT false,
  sewerage BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS service_requests (
  id SERIAL PRIMARY KEY,
  parcel_ulpin TEXT REFERENCES parcels(ulpin),
  citizen_id INTEGER REFERENCES users(id),
  type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action TEXT,
  target_record TEXT,
  timestamp TIMESTAMP DEFAULT now()
);
