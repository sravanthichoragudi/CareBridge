const Doctor = require('../models/Doctor');

// ⚡ Core Algorithm: Advance the Active Queue Line forward
const advanceQueue = (io) => async (req, res) => {
  try {
    const { doctorId, hospitalId } = req.body;

    // 1. Validation Check
    if (!doctorId || !hospitalId) {
      return res.status(400).json({ error: "Missing identity attributes: doctorId and hospitalId" });
    }

    // 2. Fetch the targeted doctor profile
    const doctor = await Doctor.findOne({ doctorId, hospitalId });

    if (!doctor) {
      return res.status(404).json({ error: "Target doctor profile matching credentials not found" });
    }

    // 3. State Guard Check: Can't advance if the current token has already caught up to total waiting patients
    if (doctor.currentToken >= doctor.totalWaiting) {
      return res.status(400).json({ 
        message: "Queue sequence absolute completion reached. No more waiting patients.",
        currentToken: doctor.currentToken,
        totalWaiting: doctor.totalWaiting
      });
    }

    // 4. Increment the active token progression index inside MongoDB
    doctor.currentToken += 1;
    await doctor.save();

    // 5. CRITICAL: Fetch ALL updated doctors for that hospital to rebuild the live grid matrix
    const refreshedDoctors = await Doctor.find({ hospitalId });

    // 6. EVENT EMISSION BROADCAST: Fire the updated matrix into the live WebSocket pipeline!
    // Every patient listening to this event on their phone will instantly see the line move.
    io.emit('queue_updated', refreshedDoctors);

    // 7. Respond cleanly to the admin panel trigger
    return res.status(200).json({
      success: true,
      message: `Queue advanced successfully to live active Token: ${doctor.currentToken}`,
      doctor
    });

  } catch (err) {
    console.error("Queue Advancement Execution Failure:", err.message);
    return res.status(500).json({ error: "Server infrastructure error during operational line modification" });
  }
};

module.exports = { advanceQueue };