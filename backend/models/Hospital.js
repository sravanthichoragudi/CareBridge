const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  hospitalId: {
    type: String,
    unique: true,
    index: true
  },
  osmId: {
    type: String,
    index: true,
    sparse: true
  },
  name: String,
  area: String,
  address: String,
  location: {
    type: { type: String, default: "Point" },
    coordinates: [Number] // [longitude, latitude]
  },
  phone: String,
  rating: Number,
  waitTime: Number,
  currentQueue: Number,
  departments: [String],
  ambulancesAvailable: Number,
  status: String
});

hospitalSchema.index({ location: "2dsphere" }); // Crucial for proximity search

module.exports = mongoose.model('Hospital', hospitalSchema);