const express = require('express');
const { advanceQueue, getDashboardStats } = require('../controllers/adminController');
const { verifyToken, authorize } = require('../middleware/auth');

const mountAdminRoutes = (io) => {
  const router = express.Router();

  router.use((req, res, next) => {
    req.io = io;
    next();
  });

  // Protect admin routes with authentication and role authorization
  router.use(verifyToken);
  router.use(authorize('admin', 'hospital_manager'));

  // Next patient queue advancement endpoints
  router.post('/next-patient', advanceQueue);
  router.post('/next-token', advanceQueue);

  // Dashboard statistics endpoint
  router.get('/stats', getDashboardStats);

  // Health check for admin routes
  router.get('/ping', (req, res) => {
    return res.status(200).json({ ok: true, route: '/api/admin/ping' });
  });

  return router;
};

module.exports = mountAdminRoutes;