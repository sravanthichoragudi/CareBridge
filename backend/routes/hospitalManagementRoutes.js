const express = require('express');
const router = express.Router();
const { 
  createHospital, 
  getAllHospitals, 
  addDoctorToHospital, 
  getHospitalStaff, 
  removeTeamMember, 
  updateHospital,
  getHospitalMetrics 
} = require('../controllers/hospitalManagementController');
const { verifyToken, authorize } = require('../middleware/auth');

// Public route to get all hospitals
router.get('/all', getAllHospitals);

// Hospital management routes (admin/hospital_manager only)
router.post('/create', verifyToken, authorize('admin', 'hospital_manager'), createHospital);
router.put('/:hospitalId', verifyToken, authorize('admin', 'hospital_manager'), updateHospital);
router.post('/add-doctor', verifyToken, authorize('admin', 'hospital_manager'), addDoctorToHospital);
router.get('/staff/:hospitalId', verifyToken, getHospitalStaff);
router.post('/remove-member', verifyToken, authorize('admin', 'hospital_manager'), removeTeamMember);
router.get('/metrics/:hospitalId', verifyToken, getHospitalMetrics);

module.exports = router;
