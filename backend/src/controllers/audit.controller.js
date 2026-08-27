const pool = require('../config/db');

// GET /api/audit-log — official/admin view of recent system actions
async function listAuditLog(req, res) {
  try {
    const result = await pool.query(
      `SELECT al.id, al.action, al.target_record, al.timestamp,
              u.name AS user_name, u.role AS user_role
       FROM audit_log al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.timestamp DESC
       LIMIT 100`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch audit log' });
  }
}

module.exports = { listAuditLog };
