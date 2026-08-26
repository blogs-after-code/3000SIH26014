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
