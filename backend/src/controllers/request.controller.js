const pool = require('../config/db');

// POST /api/requests — citizen creates a service request
async function createRequest(req, res) {
  const { parcel_ulpin, type } = req.body;
  if (!parcel_ulpin || !type) return res.status(400).json({ error: 'parcel_ulpin and type required' });
  try {
    const result = await pool.query(
      `INSERT INTO service_requests (parcel_ulpin, citizen_id, type, status)
       VALUES ($1, $2, $3, 'pending') RETURNING *`,
      [parcel_ulpin, req.user.id, type]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create request' });
  }
}

// GET /api/requests/mine — citizen's own requests
async function listMyRequests(req, res) {
  try {
    const result = await pool.query(
      'SELECT * FROM service_requests WHERE citizen_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
}

// GET /api/requests — official/admin view of all requests
async function listAllRequests(req, res) {
  try {
    const result = await pool.query('SELECT * FROM service_requests ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
}

// PATCH /api/requests/:id/status — official/admin updates status + logs to audit
async function updateStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    const result = await pool.query(
      'UPDATE service_requests SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Request not found' });

    await pool.query(
      `INSERT INTO audit_log (user_id, action, target_record) VALUES ($1, $2, $3)`,
      [req.user.id, `status -> ${status}`, `service_requests:${id}`]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update request' });
  }
}

module.exports = { createRequest, listMyRequests, listAllRequests, updateStatus };
