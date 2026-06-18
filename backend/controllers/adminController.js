const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Token = require('../models/Token');
const Appointment = require('../models/Appointment');
const { callNextPatient } = require('./queueController');

// Map advanceQueue to the FIFO queue controller logic
const advanceQueue = callNextPatient;

// Calculate Admin Panel Dashboard Statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalHospitals = await Hospital.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalPatients = await Patient.countDocuments();
    
    // Active tokens are either currently waiting or actively being called
    const activeTokens = await Token.countDocuments({
      status: { $in: ['waiting', 'active'] }
    });
    
    // Appointments scheduled for today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    
    const todaysAppointments = await Appointment.countDocuments({
      appointmentDate: { $gte: startOfToday, $lte: endOfToday }
    });

    res.status(200).json({
      success: true,
      stats: {
        totalHospitals,
        totalDoctors,
        totalPatients,
        activeTokens,
        todaysAppointments
      }
    });
  } catch (error) {
    console.error('[Admin Controller] Stats Error:', error.message);
    res.status(500).json({ error: 'Failed to calculate dashboard statistics' });
  }
};

module.exports = {
  advanceQueue,
  getDashboardStats
};