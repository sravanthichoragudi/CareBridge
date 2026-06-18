const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  symptom: { type: String, required: false },
  esiLevel: { type: Number, required: false, min: 1, max: 5 },
  tokenNumber: { type: Number, required: false },
  hospitalId: { type: String, required: false },
  status: { type: String, default: 'home' },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Patient', PatientSchema);