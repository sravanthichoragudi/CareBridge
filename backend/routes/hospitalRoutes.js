const express = require('express');
const router = express.Router();
const Hospital = require('../models/Hospital');
const { importHospitalsFromGeoapify } = require('../services/hospitalImportService');

// Helper to calculate Haversine distance in kilometers
function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return parseFloat((R * c).toFixed(2));
}

// 📍 API Endpoint: GET /api/hospitals/nearby
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lon, radius } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ error: "Missing latitude or longitude coordinates" });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const maxDist = parseInt(radius) || 10000; // default to 10KM (10,000 meters)

    const nearbyHospitals = await Hospital.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude] // GeoJSON: [longitude, latitude]
          },
          $maxDistance: maxDist
        }
      }
    });

    const hospitalsWithDistance = nearbyHospitals.map(h => {
      const hObj = h.toObject();
      const hLon = h.location.coordinates[0];
      const hLat = h.location.coordinates[1];
      hObj.distance = getHaversineDistance(latitude, longitude, hLat, hLon);
      hObj.departments = hObj.departments || ['Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'General Medicine', 'Pediatrics'];
      return hObj;
    });

    // Sort by distance ascending
    hospitalsWithDistance.sort((a, b) => a.distance - b.distance);

    res.json(hospitalsWithDistance);
  } catch (err) {
    console.error("Geospatial Error:", err.message);
    res.status(500).json({ error: "Server error executing geospatial lookup" });
  }
});

// 📋 API Endpoint: GET /api/hospitals/all
router.get('/all', async (req, res) => {
  try {
    const hospitals = await Hospital.find({}).sort({ name: 1 });
    res.json(hospitals);
  } catch (err) {
    console.error('Failed to fetch all hospitals:', err.message);
    res.status(500).json({ error: 'Server error fetching hospital registry' });
  }
});

// 🏁 API Endpoint: POST /api/hospitals/import
router.post('/import', async (req, res) => {
  try {
    const { lat, lon, radius } = req.body;
    const targetLat = parseFloat(lat) || 16.5061;
    const targetLon = parseFloat(lon) || 80.6480;
    const targetRadius = parseInt(radius) || 20000;

    const result = await importHospitalsFromGeoapify(targetLat, targetLon, targetRadius);
    res.status(200).json({
      success: true,
      message: 'Hospitals imported from Geoapify successfully',
      importedCount: result.count
    });
  } catch (err) {
    console.error("Geoapify Import Route Error:", err.message);
    res.status(500).json({ error: "Failed to import hospitals from Geoapify: " + err.message });
  }
});

module.exports = router;