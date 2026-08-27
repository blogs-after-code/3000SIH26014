const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const analyticsController = require('../controllers/analytics.controller');

router.get('/summary', requireAuth, requireRole('official', 'admin'), analyticsController.getSummary);

module.exports = router;
