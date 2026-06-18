const axios = require('axios');
const Doctor = require('../models/Doctor');
const Token = require('../models/Token');
const Patient = require('../models/Patient');

const getRealTravelData = async (origin, destination) => {
  if (!origin || !destination || origin.length !== 2 || destination.length !== 2) {
    return { distance: 0, time: 0 };
  }

  const [originLat, originLon] = origin;
  const [destLat, destLon] = destination;
  const apiKey = process.env.GEOAPIFY_API_KEY;

  if (!apiKey) {
    throw new Error('Missing GEOAPIFY_API_KEY in backend environment');
  }

  const params = new URLSearchParams({
    apiKey,
    waypoints: `${originLat},${originLon}|${destLat},${destLon}`,
    mode: 'drive',
    format: 'json'
  });

  const url = `https://api.geoapify.com/v1/routing?${params.toString()}`;
  const response = await axios.get(url, { timeout: 15000 });

  const route = response.data?.features?.[0]?.properties?.route || response.data?.features?.[0]?.properties;

  const distanceMeters = route?.distance || 0;
  const travelTimeSeconds = route?.time || 0;

  return {
    distance: parseFloat((distanceMeters / 1000).toFixed(2)),
    time: parseFloat((travelTimeSeconds / 60).toFixed(1))
  };
};

// FIFO Queue Algorithm: Call Next Patient
const callNextPatient = async (req, res) => {
  try {
    const { doctorId, hospitalId } = req.body;

    if (!doctorId || !hospitalId) {
      return res.status(400).json({ error: "Missing doctorId or hospitalId parameters" });
    }

    const doctor = await Doctor.findOne({ doctorId, hospitalId });
    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }

    // 1. Mark current active token as completed
    await Token.updateMany(
      { doctorId, hospitalId, status: 'active' },
      { $set: { status: 'completed' } }
    );

    // 2. Find next waiting token (FIFO: sorted by tokenNumber ascending)
    const nextToken = await Token.findOne({
      doctorId,
      hospitalId,
      status: 'waiting'
    }).sort({ tokenNumber: 1 });

    if (nextToken) {
      // Set next token to active
      nextToken.status = 'active';
      await nextToken.save();

      // Update doctor current token
      doctor.currentToken = nextToken.tokenNumber;
    } else {
      doctor.currentToken = 0;
    }

    // 3. Count remaining waiting tokens
    const remainingWaiting = await Token.countDocuments({
      doctorId,
      hospitalId,
      status: 'waiting'
    });

    doctor.queueCount = remainingWaiting;
    doctor.totalWaiting = remainingWaiting; // legacy compatibility
    await doctor.save();

    // 4. Emit queue updated socket event
    if (req.io) {
      req.io.emit('queue_updated', {
        hospitalId,
        doctorId
      });
    }

    // 5. Fetch called patient details to return to UI
    let patientDetails = null;
    if (nextToken) {
      patientDetails = await Patient.findOne({ patientId: nextToken.patientId });
    }

    res.status(200).json({
      success: true,
      message: nextToken ? `Next patient token ${nextToken.tokenNumber} is now active` : 'Queue is empty. No more waiting patients.',
      currentToken: doctor.currentToken,
      queueCount: doctor.queueCount,
      doctor: {
        doctorId: doctor.doctorId,
        hospitalId: doctor.hospitalId,
        currentToken: doctor.currentToken,
        queueCount: doctor.queueCount,
        totalWaiting: doctor.totalWaiting
      },
      patientDetails
    });
  } catch (error) {
    console.error('[Queue Controller] callNextPatient Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Retrieve waiting queue for a specific doctor
const getDoctorQueue = async (req, res) => {
  try {
    const { hospitalId, doctorId } = req.query;

    if (!hospitalId || !doctorId) {
      return res.status(400).json({ error: "hospitalId and doctorId parameters are required" });
    }

    // Get all waiting tokens for this doctor
    const waitingTokens = await Token.find({
      hospitalId,
      doctorId,
      status: 'waiting'
    }).sort({ tokenNumber: 1 });

    // Populate patient names/phones
    const queueList = [];
    for (const token of waitingTokens) {
      const patient = await Patient.findOne({ patientId: token.patientId });
      queueList.push({
        tokenNumber: token.tokenNumber,
        patientName: patient ? patient.name : 'Unknown Patient',
        patientPhone: patient ? patient.phone : 'N/A',
        createdAt: token.createdAt
      });
    }

    // Fetch active token
    const activeToken = await Token.findOne({
      hospitalId,
      doctorId,
      status: 'active'
    });

    let activePatientName = 'None';
    if (activeToken) {
      const patient = await Patient.findOne({ patientId: activeToken.patientId });
      activePatientName = patient ? patient.name : 'Unknown Patient';
    }

    res.status(200).json({
      success: true,
      currentToken: activeToken ? activeToken.tokenNumber : 0,
      activePatientName,
      waitingQueue: queueList
    });
  } catch (error) {
    console.error('[Queue Controller] getDoctorQueue Error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { callNextPatient, getDoctorQueue };