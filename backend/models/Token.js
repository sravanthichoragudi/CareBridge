const mongoose = require('mongoose');

const TokenSchema = new mongoose.Schema({
  tokenNumber: {
    type: Number,
    required: true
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
  status: {
    type: String,
    enum: ['waiting', 'active', 'completed', 'cancelled'],
    default: 'waiting'
  },
  isEmergency: {
    type: Boolean,
    default: false,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure uniqueness of active/waiting tokens per doctor-patient if necessary,
// or just simple indexes
TokenSchema.index({ hospitalId: 1, doctorId: 1, tokenNumber: 1 });

module.exports = mongoose.model('Token', TokenSchema);
