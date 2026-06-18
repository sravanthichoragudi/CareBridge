const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Token = require('../models/Token');
const Hospital = require('../models/Hospital');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// Helper to calculate Haversine distance in kilometers
function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

const formatTimeSlot = (doctor) => {
  const now = new Date();
  const waitingMinutes = (doctor.queueCount || 0) * (doctor.avgTime || 10);
  const start = new Date(now.getTime() + waitingMinutes * 60000);
  const end = new Date(start.getTime() + (doctor.avgTime || 10) * 60000);
  return `${start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} – ${end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
};

const findNearestHospital = async (lat, lon) => {
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lon);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  return Hospital.findOne({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: 50000
      }
    }
  });
};

const selectEmergencyDoctor = async (hospitalId) => {
  let doctor = await Doctor.findOne({ hospitalId, availability: true })
    .sort({ queueCount: 1, experience: -1 });

  if (!doctor) {
    doctor = await Doctor.findOne({ hospitalId }).sort({ queueCount: 1, experience: -1 });
  }

  return doctor;
};

const createTokenRecord = async ({ name, phone, patientId, doctorId, hospitalId, department, symptom, userLat, userLon, isEmergency = false }) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let patient = await Patient.findOne({ patientId }).session(session);
    if (!patient) {
      patient = new Patient({
        patientId,
        name,
        phone: phone || 'N/A',
        symptom: symptom || undefined,
        hospitalId,
        status: 'waiting'
      });
    } else {
      patient.name = name || patient.name;
      patient.phone = phone || patient.phone || 'N/A';
      patient.symptom = symptom || patient.symptom;
      patient.hospitalId = hospitalId;
      patient.status = 'waiting';
    }
    await patient.save({ session });

    const doctor = await Doctor.findOne({ doctorId, hospitalId }).session(session);
    if (!doctor) {
      throw new Error('Doctor not found at the selected hospital');
    }

    const hospital = await Hospital.findOne({ hospitalId }).session(session);
    let distance = 0;
    if (hospital && userLat != null && userLon != null) {
      const hLon = hospital.location.coordinates[0];
      const hLat = hospital.location.coordinates[1];
      distance = getHaversineDistance(parseFloat(userLat), parseFloat(userLon), hLat, hLon);
    }

    const lastToken = await Token.findOne({ doctorId, hospitalId }).sort({ tokenNumber: -1 }).session(session);
    const assignedTokenNumber = lastToken ? lastToken.tokenNumber + 1 : 1;

    const tokenRecord = new Token({
      tokenNumber: assignedTokenNumber,
      patientId,
      doctorId,
      hospitalId,
      status: 'waiting',
      isEmergency: isEmergency === true
    });
    await tokenRecord.save({ session });

    const waitingCount = await Token.countDocuments({
      doctorId,
      hospitalId,
      status: 'waiting'
    }).session(session);

    doctor.queueCount = waitingCount;
    doctor.totalWaiting = waitingCount;
    await doctor.save({ session });

    const appointment = new Appointment({
      appointmentId: `APPT_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      patientId,
      doctorId,
      hospitalId,
      department: department || doctor.department || 'General Medicine',
      tokenNumber: assignedTokenNumber,
      appointmentDate: new Date(),
      status: 'waiting',
      queueStatus: 'Waiting'
    });
    await appointment.save({ session });

    const patientsAhead = await Token.countDocuments({
      hospitalId,
      doctorId,
      status: 'waiting',
      tokenNumber: { $lt: assignedTokenNumber }
    }).session(session);

    const avgTime = doctor.avgTime || 10;
    const estimatedWaitTime = patientsAhead * avgTime;

    await session.commitTransaction();
    session.endSession();

    return {
      tokenRecord,
      doctor,
      hospital,
      distance,
      patientsAhead,
      estimatedWaitTime,
      currentToken: doctor.currentToken || 0,
      queueStatus: 'Waiting',
      availableSlot: formatTimeSlot(doctor)
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const registerPatient = async (req, res) => {
  try {
    const { name, phone, patientId, doctorId, hospitalId, userLat, userLon, symptom, department } = req.body;

    if (!name || !patientId || !doctorId || !hospitalId) {
      return res.status(400).json({
        error: 'Missing required fields: name, patientId, doctorId, or hospitalId'
      });
    }

    const result = await createTokenRecord({
      name,
      phone,
      patientId,
      doctorId,
      hospitalId,
      department,
      symptom,
      userLat,
      userLon,
      isEmergency: false
    });

    if (req.io) {
      req.io.emit('queue_updated', {
        hospitalId,
        doctorId
      });
    }

    res.status(201).json({
      success: true,
      message: 'Patient registered in the queue successfully',
      tokenNumber: result.tokenRecord.tokenNumber,
      doctorName: result.doctor.name,
      doctorId: result.doctor.doctorId,
      hospitalId: result.hospital?.hospitalId,
      hospitalName: result.hospital?.name,
      department: result.doctor.department,
      avgTime: result.doctor.avgTime,
      distance: result.distance,
      patientsAhead: result.patientsAhead,
      estimatedWaitTime: result.estimatedWaitTime,
      currentToken: result.currentToken,
      queueStatus: result.queueStatus,
      availableSlot: result.availableSlot,
      isEmergency: false
    });
  } catch (err) {
    console.error('Patient Queue Registration Crash:', err.message);
    if (err.message.includes('Doctor not found')) {
      return res.status(404).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server failure during queue registration' });
  }
};

const registerEmergency = async (req, res) => {
  try {
    const { userLat, userLon, phone, symptom, patientId: bodyPatientId } = req.body;
    const locationLat = parseFloat(userLat);
    const locationLon = parseFloat(userLon);

    const existingPatient = req.user ?
      await Patient.findOne({ patientId: req.user.id || req.user._id }) :
      phone ? await Patient.findOne({ phone }) : null;

    const patientId = req.user?.id || req.user?._id || bodyPatientId ||
      (phone ? `guest_${phone.replace(/\D/g, '')}` : `guest_${Date.now()}`);

    const patientName = existingPatient?.name || 'Emergency Patient';
    const patientPhone = phone || existingPatient?.phone || '9999999999';

    const nearestHospital = (Number.isFinite(locationLat) && Number.isFinite(locationLon)) ?
      await findNearestHospital(locationLat, locationLon) :
      null;

    const hospital = nearestHospital || await Hospital.findOne({}).sort({ name: 1 });
    if (!hospital) {
      return res.status(404).json({ error: 'No hospitals are registered for emergency routing.' });
    }

    const doctor = await selectEmergencyDoctor(hospital.hospitalId);
    if (!doctor) {
      return res.status(404).json({ error: 'No doctors available at the nearest hospital.' });
    }

    const result = await createTokenRecord({
      name: patientName,
      phone: patientPhone,
      patientId,
      doctorId: doctor.doctorId,
      hospitalId: hospital.hospitalId,
      department: doctor.department,
      symptom,
      userLat: Number.isFinite(locationLat) ? locationLat : null,
      userLon: Number.isFinite(locationLon) ? locationLon : null,
      isEmergency: true
    });

    if (req.io) {
      req.io.emit('queue_updated', {
        hospitalId: hospital.hospitalId,
        doctorId: doctor.doctorId
      });
    }

    res.status(201).json({
      success: true,
      message: 'Emergency SOS token created and routed to the nearest available hospital.',
      tokenNumber: result.tokenRecord.tokenNumber,
      doctorName: doctor.name,
      doctorId: doctor.doctorId,
      hospitalId: hospital.hospitalId,
      hospitalName: hospital.name,
      department: doctor.department,
      avgTime: doctor.avgTime,
      distance: result.distance,
      patientsAhead: result.patientsAhead,
      estimatedWaitTime: result.estimatedWaitTime,
      currentToken: result.currentToken,
      queueStatus: result.queueStatus,
      availableSlot: result.availableSlot,
      isEmergency: true,
      symptom: symptom || 'Emergency'
    });
  } catch (err) {
    console.error('Emergency SOS Registration Crash:', err.message);
    res.status(500).json({ error: 'Server failure during emergency registration' });
  }
};

module.exports = { registerPatient, registerEmergency };