const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const { getDoctorQueue } = require('../controllers/queueController');

// 🩺 API Endpoint: GET /api/doctors/filter
router.get('/filter', async (req, res) => {
  try {
    const { hospitalId, department, disease } = req.query;

    if (!hospitalId) {
      return res.status(400).json({ error: "hospitalId parameter is required" });
    }

    let query = { hospitalId: hospitalId };

    if (department) {
      query.department = department;
    } else if (disease) {
      // Compatibility fallback
      query.diseasesHandled = disease;
    }

    // Sort: Availability (true first -> descending), Lowest Queue Count (ascending), Highest Experience (descending)
    const filteredDoctors = await Doctor.find(query).sort({
      availability: -1,
      queueCount: 1,
      experience: -1
    });

    const enrichedDoctors = filteredDoctors.map((doctor) => {
      const waitMinutes = (doctor.queueCount || 0) * (doctor.avgTime || 10);
      const now = new Date();
      const start = new Date(now.getTime() + waitMinutes * 60000);
      const end = new Date(start.getTime() + ((doctor.avgTime || 10) * 60000));

      return {
        doctorId: doctor.doctorId,
        hospitalId: doctor.hospitalId,
        name: doctor.name,
        department: doctor.department,
        specialty: doctor.specialty,
        experience: doctor.experience,
        availability: doctor.availability,
        queueCount: doctor.queueCount,
        currentToken: doctor.currentToken,
        avgTime: doctor.avgTime,
        diseasesHandled: doctor.diseasesHandled,
        availableSlot: `${start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} – ${end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`,
        queueLength: doctor.queueCount,
        status: doctor.availability ? 'Available' : 'Busy'
      };
    });

    res.json(enrichedDoctors);
  } catch (err) {
    console.error("Doctor Fetch Error:", err.message);
    res.status(500).json({ error: "Server error querying doctors registry" });
  }
});

// 🩺 API Endpoint: GET /api/doctors/queue
router.get('/queue', getDoctorQueue);

module.exports = router;