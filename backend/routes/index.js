const express = require('express');
const router = express.Router();

// Example route
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'QueueX Backend is running' });
});

// Add symptom reporting endpoint
router.post('/symptoms', (req, res) => {
  // TODO: Implement symptom triage logic
  res.json({ message: 'Symptom received' });
});

// Add token generation endpoint
router.get('/token', (req, res) => {
  // TODO: Implement token generation logic
  res.json({ token: Math.random().toString(36).substr(2, 9) });
});

module.exports = router;
