const pool = require('../config/db');

// GET /api/analytics/summary — basic counts for the official/admin dashboard
async function getSummary(req, res) {
  try {
    const [requestsByStatus, totalParcels, taxByStatus] = await Promise.all([
      pool.query('SELECT status, COUNT(*)::int AS count FROM service_requests GROUP BY status'),
      pool.query('SELECT COUNT(*)::int AS count FROM parcels'),
      pool.query('SELECT tax_status, COUNT(*)::int AS count FROM tax_records GROUP BY tax_status'),
    ]);

    const requestCounts = { pending: 0, approved: 0, rejected: 0, resolved: 0 };
    for (const row of requestsByStatus.rows) requestCounts[row.status] = row.count;

    const taxCounts = {};
    for (const row of taxByStatus.rows) taxCounts[row.tax_status] = row.count;

    res.json({
      totalParcels: totalParcels.rows[0].count,
      totalRequests: Object.values(requestCounts).reduce((a, b) => a + b, 0),
      requestsByStatus: requestCounts,
      taxByStatus: taxCounts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch analytics summary' });
  }
}

module.exports = { getSummary };
