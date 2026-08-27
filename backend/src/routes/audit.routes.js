const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const auditController = require('../controllers/audit.controller');

router.get('/', requireAuth, requireRole('official', 'admin'), auditController.listAuditLog);

module.exports = router;
