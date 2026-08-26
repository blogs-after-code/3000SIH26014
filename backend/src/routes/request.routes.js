const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const requestController = require('../controllers/request.controller');

router.post('/', requireAuth, requestController.createRequest);
router.get('/mine', requireAuth, requestController.listMyRequests);
router.get('/', requireAuth, requireRole('official', 'admin'), requestController.listAllRequests);
router.patch('/:id/status', requireAuth, requireRole('official', 'admin'), requestController.updateStatus);

module.exports = router;
