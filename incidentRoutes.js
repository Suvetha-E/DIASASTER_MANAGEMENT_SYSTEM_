const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');

router.get('/pending', incidentController.getAllIncidents);
router.post('/report', incidentController.reportIncident); // Ensure this matches!
router.put('/assign', incidentController.assignIncident);

module.exports = router;