const express = require('express');
const router = express.Router();
const { registerPatient, registerEmergency } = require('../controllers/patientController');
const { verifyToken, authorize } = require('../middleware/auth');

// 🏁 API Route Entry Point: POST /api/patient/register
router.post('/register', verifyToken, authorize('patient'), registerPatient);

// 🚨 Emergency SOS Route: POST /api/patient/emergency
// Public guest access is allowed so SOS can be triggered from the login page.
router.post('/emergency', registerEmergency);

module.exports = router;