const pool = require('../config/db');

// GET /api/parcels?query=...  (matches ulpin or district)
async function searchParcels(req, res) {
  const { query } = req.query;
  try {
    const result = query
      ? await pool.query(
          `SELECT ulpin, district, state, area FROM parcels
           WHERE ulpin ILIKE $1 OR district ILIKE $1 LIMIT 25`,
          [`%${query}%`]
        )
      : await pool.query('SELECT ulpin, district, state, area FROM parcels LIMIT 25');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to search parcels' });
  }
}

// GET /api/parcels/geojson?query=...  (same matching as searchParcels, but
// returns polygon geometry too, as a GeoJSON FeatureCollection for the map view)
async function searchParcelsGeoJSON(req, res) {
  const { query } = req.query;
  try {
    const result = query
      ? await pool.query(
          `SELECT ulpin, district, state, area, ST_AsGeoJSON(geom) AS geom_json
           FROM parcels WHERE ulpin ILIKE $1 OR district ILIKE $1 LIMIT 100`,
          [`%${query}%`]
        )
      : await pool.query(
          `SELECT ulpin, district, state, area, ST_AsGeoJSON(geom) AS geom_json
           FROM parcels LIMIT 100`
        );

    const features = result.rows
      .filter((row) => row.geom_json)
      .map((row) => ({
        type: 'Feature',
        geometry: JSON.parse(row.geom_json),
        properties: {
          ulpin: row.ulpin,
          district: row.district,
          state: row.state,
          area: row.area,
        },
      }));

    res.json({ type: 'FeatureCollection', features });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch parcel geometries' });
  }
}

// GET /api/parcels/:ulpin — pulls parcel + all linked layers
async function getParcelDetail(req, res) {
  const { ulpin } = req.params;
  try {
    const parcel = await pool.query('SELECT * FROM parcels WHERE ulpin = $1', [ulpin]);
    if (parcel.rows.length === 0) return res.status(404).json({ error: 'Parcel not found' });

    const [ror, registration, zoning, building, encumbrance, disputes, utilities, tax] = await Promise.all([
      pool.query('SELECT * FROM ror WHERE parcel_ulpin = $1', [ulpin]),
      pool.query('SELECT * FROM registration WHERE parcel_ulpin = $1', [ulpin]),
      pool.query('SELECT * FROM zoning_info WHERE parcel_ulpin = $1', [ulpin]),
      pool.query('SELECT * FROM building_permissions WHERE parcel_ulpin = $1', [ulpin]),
      pool.query('SELECT * FROM encumbrance WHERE parcel_ulpin = $1', [ulpin]),
      pool.query('SELECT * FROM disputes WHERE parcel_ulpin = $1', [ulpin]),
      pool.query('SELECT * FROM utilities WHERE parcel_ulpin = $1', [ulpin]),
      pool.query('SELECT * FROM tax_records WHERE parcel_ulpin = $1', [ulpin]),
    ]);

    res.json({
      parcel: parcel.rows[0],
      ror: ror.rows,
      registration: registration.rows,
      zoning: zoning.rows,
      building: building.rows,
      encumbrance: encumbrance.rows,
      disputes: disputes.rows,
      utilities: utilities.rows,
      tax: tax.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch parcel detail' });
  }
}

module.exports = { searchParcels, searchParcelsGeoJSON, getParcelDetail };
