const pool = require('./db');

async function seed() {
  await pool.query(`
    INSERT INTO parcels (ulpin, district, state, area, geom) VALUES
    ('UP-VAR-0001', 'Varanasi', 'Uttar Pradesh', 1200, ST_GeomFromText('POLYGON((83.00 25.30, 83.01 25.30, 83.01 25.31, 83.00 25.31, 83.00 25.30))', 4326)),
    ('UP-VAR-0002', 'Varanasi', 'Uttar Pradesh', 800, ST_GeomFromText('POLYGON((83.02 25.32, 83.03 25.32, 83.03 25.33, 83.02 25.33, 83.02 25.32))', 4326))
    ON CONFLICT (ulpin) DO NOTHING;
  `);

  await pool.query(`
    INSERT INTO ror (parcel_ulpin, owner_name, ownership_type, share) VALUES
    ('UP-VAR-0001', 'Ram Prasad', 'individual', '100%'),
    ('UP-VAR-0002', 'Sunita Devi', 'individual', '100%');
  `);

  await pool.query(`
    INSERT INTO zoning_info (parcel_ulpin, land_use_type, master_plan_ref) VALUES
    ('UP-VAR-0001', 'residential', 'MP-2031-VAR-12'),
    ('UP-VAR-0002', 'agricultural', 'MP-2031-VAR-07');
  `);

  await pool.query(`
    INSERT INTO registration (parcel_ulpin, transaction_type, transaction_date, parties, doc_ref) VALUES
    ('UP-VAR-0001', 'sale', '2025-06-12', 'Mahesh Kumar → Ram Prasad', 'REG-VAR-2025-4471'),
    ('UP-VAR-0002', 'inheritance', '2024-02-03', 'Late Gopal Devi → Sunita Devi', 'REG-VAR-2024-1183');
  `);

  await pool.query(`
    INSERT INTO building_permissions (parcel_ulpin, status, approval_date, doc_ref) VALUES
    ('UP-VAR-0001', 'approved', '2025-07-20', 'BP-VAR-2025-0891'),
    ('UP-VAR-0002', 'not_applicable', NULL, NULL);
  `);

  await pool.query(`
    INSERT INTO encumbrance (parcel_ulpin, status, lender, details) VALUES
    ('UP-VAR-0001', 'none', NULL, NULL),
    ('UP-VAR-0002', 'mortgaged', 'State Bank of India', 'Agricultural loan, sanctioned 2023');
  `);

  await pool.query(`
    INSERT INTO disputes (parcel_ulpin, status, case_ref, details) VALUES
    ('UP-VAR-0001', 'none', NULL, NULL),
    ('UP-VAR-0002', 'none', NULL, NULL);
  `);

  await pool.query(`
    INSERT INTO utilities (parcel_ulpin, water, electricity, sewerage) VALUES
    ('UP-VAR-0001', true, true, true),
    ('UP-VAR-0002', true, true, false);
  `);

  await pool.query(`
    INSERT INTO tax_records (parcel_ulpin, assessed_value, tax_status, last_paid) VALUES
    ('UP-VAR-0001', 850000, 'paid', '2026-04-01'),
    ('UP-VAR-0002', 320000, 'pending', '2025-04-01');
  `);

  console.log('Seed complete.');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
