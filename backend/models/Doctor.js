const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  doctorId: {
    type: String,
    required: true,
    unique: true
  },
  hospitalId: {
    type: String,
    required: true,
    index: true // Indexed to instantly pull doctors matching a chosen facility
  },
  name: {
    type: String,
    required: true
  },
  specialty: {
    type: String,
    required: false
  },
  department: {
    type: String,
    required: true,
    index: true
  },
  experience: {
    type: Number,
    default: 0
  },
  availability: {
    type: Boolean,
    default: true
  },
  queueCount: {
    type: Number,
    default: 0
  },
  currentToken: {
    type: Number,
    default: 0
  },
  totalWaiting: {
    type: Number,
    default: 0
  },
  avgTime: {
    type: Number,
    default: 10
  },
  diseasesHandled: {
    type: [String],
    required: false,
    default: [],
    index: true // Indexed so searching for doctors treating "DIS_FEVER" is instant
  }
}, { timestamps: true });

DoctorSchema.pre('save', function(next) {
  if (!this.department && this.specialty) {
    this.department = this.specialty;
  }
  if (this.department && !this.specialty) {
    this.specialty = this.department;
  }
  if (this.queueCount !== undefined) {
    this.totalWaiting = this.queueCount;
  }
  next();
});

module.exports = mongoose.model('Doctor', DoctorSchema);