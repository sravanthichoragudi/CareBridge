const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
require('dotenv').config();

const connectDB = require('./config/db');
const User = require('./models/User');

// 🚀 1. INITIALIZE EXPRESS APP ENGINE
const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const ensureDemoUsers = async () => {
  try {
    const demoAccounts = [
      { name: 'Demo Patient', email: 'demo@patient.com', password: 'password', role: 'patient', isVerified: true, isActive: true },
      { name: 'Demo Admin', email: 'admin@hospital.com', password: 'password', role: 'admin', isVerified: true, isActive: true }
    ];

    for (const account of demoAccounts) {
      const existing = await User.findOne({ email: account.email });
      if (!existing) {
        await User.create(account);
        console.log(`✅ Created demo user: ${account.email}`);
      }
    }
  } catch (error) {
    console.error('❌ Demo user setup failed:', error.message);
  }
};

connectDB().then(() => ensureDemoUsers()).catch((err) => console.error('DB startup error:', err));

// 🤝 2. INITIALIZE THE HTTP SERVER & SOCKET.IO HUBS
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// 🛣️ 3. IMPORT ALL ROUTE ENGINES
const authRouter = require('./routes/authRoutes');
const hospitalRouter = require('./routes/hospitalRoutes');
const hospitalManagementRouter = require('./routes/hospitalManagementRoutes');
const doctorRouter = require('./routes/doctorRoutes');
const patientRouter = require('./routes/patientRoutes');
const mountAdminRoutes = require('./routes/adminRoutes');

// ⚙️ 4. MOUNT ROUTE ENGINES
// Attach socket instance to every request so controllers can emit events
app.use((req, res, next) => {
  req.io = io;
  next();
});

app.use('/api/auth', authRouter);
app.use('/api/hospitals', hospitalRouter);
app.use('/api/hospital-management', hospitalManagementRouter);
app.use('/api/doctors', doctorRouter);
app.use('/api/patient', patientRouter);
app.use('/api/admin', mountAdminRoutes(io));

// ⚡ 5. SOCKET.IO CONNECTION HANDLER
io.on('connection', (socket) => {
  console.log(`⚡ Device connected to live synchronization node: ${socket.id}`);
});

// 🚀 6. START SERVER
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 CareBridge Core Backend spinning smoothly on port ${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Stop the running backend process or change PORT in backend/.env.`);
    process.exit(1);
  }
  throw err;
});
