const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const parcelController = require('../controllers/parcel.controller');

// Public search (citizen-facing) — can be locked behind requireAuth later if needed
router.get('/', parcelController.searchParcels);
router.get('/geojson', parcelController.searchParcelsGeoJSON); // must come before /:ulpin
router.get('/:ulpin', parcelController.getParcelDetail);

module.exports = router;
