const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  appointmentId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  patientId: {
    type: String,
    required: true,
    index: true
  },
  doctorId: {
    type: String,
    required: true,
    index: true
  },
  hospitalId: {
    type: String,
    required: true,
    index: true
  },
  department: {
    type: String,
    required: true,
    index: true
  },
  tokenNumber: {
    type: Number,
    required: true
  },
  appointmentDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['waiting', 'confirmed', 'completed', 'cancelled'],
    default: 'waiting',
    index: true
  },
  queueStatus: {
    type: String,
    default: 'Waiting'
  }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);
