const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

// Create new hospital
const createHospital = async (req, res) => {
  try {
    const { name, area, address, phone, departments, ambulancesAvailable, location } = req.body;

    if (!name || !area || !address) {
      return res.status(400).json({ error: 'Name, area, and address are required.' });
    }

    // Generate unique hospital ID
    const hospitalId = `HOSP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const hospital = await Hospital.create({
      hospitalId,
      name,
      area,
      address,
      phone,
      departments: departments || [],
      ambulancesAvailable: ambulancesAvailable || 0,
      location: location || { type: 'Point', coordinates: [0, 0] },
      status: 'active'
    });

    res.status(201).json({ 
      success: true, 
      message: 'Hospital created successfully',
      hospital 
    });
  } catch (err) {
    console.error('Create hospital error:', err.message);
    res.status(500).json({ error: 'Failed to create hospital.' });
  }
};

// Get all hospitals
const getAllHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.find({}).sort({ name: 1 });
    res.json(hospitals);
  } catch (err) {
    console.error('Fetch hospitals error:', err.message);
    res.status(500).json({ error: 'Failed to fetch hospitals.' });
  }
};

// Add doctor to hospital
const addDoctorToHospital = async (req, res) => {
  try {
    const { hospitalId, name, specialty, department, diseasesHandled, avgTime } = req.body;

    if (!hospitalId || !name || !specialty) {
      return res.status(400).json({ error: 'Hospital ID, name, and specialty are required.' });
    }

    const hospital = await Hospital.findOne({ hospitalId });
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found.' });
    }

    const doctorId = `DR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const doctorDepartment = department || specialty;

    const doctor = await Doctor.create({
      doctorId,
      hospitalId,
      name,
      specialty,
      department: doctorDepartment,
      diseasesHandled: diseasesHandled || [],
      avgTime: avgTime || 10,
      currentToken: 0,
      totalWaiting: 0
    });

    res.status(201).json({ 
      success: true, 
      message: 'Doctor added to hospital successfully',
      doctor 
    });
  } catch (err) {
    console.error('Add doctor error:', err.message);
    res.status(500).json({ error: 'Failed to add doctor to hospital.' });
  }
};

// Get hospital staff (doctors)
const getHospitalStaff = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    const doctors = await Doctor.find({ hospitalId }).sort({ name: 1 });
    const users = await User.find({ hospitalId, role: { $in: ['doctor', 'hospital_manager'] } }).select('-password');

    res.json({ 
      success: true, 
      doctors, 
      staff: users 
    });
  } catch (err) {
    console.error('Get staff error:', err.message);
    res.status(500).json({ error: 'Failed to fetch hospital staff.' });
  }
};

// Remove/discard doctor or team member
const removeTeamMember = async (req, res) => {
  try {
    const { userId, doctorId, reason } = req.body;

    let result = null;

    if (userId) {
      result = await User.findByIdAndUpdate(userId, { isActive: false }, { new: true });
    } else if (doctorId) {
      result = await Doctor.findOneAndDelete({ doctorId });
    }

    if (!result) {
      return res.status(404).json({ error: 'Team member not found.' });
    }

    res.json({ 
      success: true, 
      message: `Team member removed due to: ${reason || 'Policy violation'}`,
      result 
    });
  } catch (err) {
    console.error('Remove team error:', err.message);
    res.status(500).json({ error: 'Failed to remove team member.' });
  }
};

// Update hospital details
const updateHospital = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { name, area, address, phone, departments, ambulancesAvailable, status } = req.body;

    const hospital = await Hospital.findOneAndUpdate(
      { hospitalId },
      { name, area, address, phone, departments, ambulancesAvailable, status },
      { new: true }
    );

    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found.' });
    }

    res.json({ 
      success: true, 
      message: 'Hospital updated successfully',
      hospital 
    });
  } catch (err) {
    console.error('Update hospital error:', err.message);
    res.status(500).json({ error: 'Failed to update hospital.' });
  }
};

// Get hospital performance metrics
const getHospitalMetrics = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    const doctors = await Doctor.find({ hospitalId });
    const totalDoctors = doctors.length;
    const totalPatients = doctors.reduce((sum, d) => sum + (d.totalWaiting || 0), 0);
    const avgWaitTime = doctors.reduce((sum, d) => sum + (d.avgTime || 0), 0) / (totalDoctors || 1);

    res.json({ 
      success: true, 
      metrics: {
        hospitalId,
        totalDoctors,
        totalPatients,
        avgWaitTime: Math.round(avgWaitTime),
        doctors: doctors.map(d => ({
          name: d.name,
          specialty: d.specialty,
          currentToken: d.currentToken,
          totalWaiting: d.totalWaiting
        }))
      }
    });
  } catch (err) {
    console.error('Get metrics error:', err.message);
    res.status(500).json({ error: 'Failed to fetch hospital metrics.' });
  }
};

module.exports = {
  createHospital,
  getAllHospitals,
  addDoctorToHospital,
  getHospitalStaff,
  removeTeamMember,
  updateHospital,
  getHospitalMetrics
};
