const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') }); // Load .env relative to this file

const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const mockHospitals = [
  { hospitalId: "HOSP_PVPSIT", name: "PVPSIT Campus Triage Clinic", address: "Kanuru, Vijayawada - 520007", location: { type: "Point", coordinates: [80.6942, 16.4877] } },
  { hospitalId: "HOSP_BENZ", name: "Care & Cure Medical Center", address: "Near Benz Circle, MG Road, Vijayawada", location: { type: "Point", coordinates: [80.6442, 16.5010] } },
  { hospitalId: "HOSP_GOVT", name: "Vijayawada Central General Hospital", address: "Hanumanpet, Vijayawada", location: { type: "Point", coordinates: [80.6238, 16.5145] } },
  { hospitalId: "HOSP_GIRI", name: "Giri Road Community Health Hub", address: "Suryaraopeta, Vijayawada", location: { type: "Point", coordinates: [80.6550, 16.5102] } },
  { hospitalId: "HOSP_RURAL", name: "Poranki Rural Wellness Outpost", address: "Bandar Road, Poranki", location: { type: "Point", coordinates: [80.7230, 16.4725] } }
];

const mockDoctors = [
  { doctorId: "DR_ANAND", hospitalId: "HOSP_PVPSIT", name: "Dr. Anand Kumar", specialty: "General Medicine", currentToken: 2, totalWaiting: 3, avgTime: 10, diseasesHandled: ["DIS_FEVER", "DIS_COUGH"] },
  { doctorId: "DR_KIRAN", hospitalId: "HOSP_PVPSIT", name: "Dr. Lakshmi Kiran", specialty: "Cardiology", currentToken: 1, totalWaiting: 5, avgTime: 15, diseasesHandled: ["DIS_HEART_PALP", "DIS_CHEST_PAIN"] },
  { doctorId: "DR_SARATH", hospitalId: "HOSP_BENZ", name: "Dr. Sarath Babu", specialty: "Pulmonology", currentToken: 4, totalWaiting: 2, avgTime: 12, diseasesHandled: ["DIS_ASTHMA", "DIS_COUGH"] },
  { doctorId: "DR_RAMESH", hospitalId: "HOSP_BENZ", name: "Dr. P. Ramesh", specialty: "General Medicine", currentToken: 0, totalWaiting: 1, avgTime: 8, diseasesHandled: ["DIS_FEVER"] },
  { doctorId: "DR_PRIYA", hospitalId: "HOSP_GOVT", name: "Dr. Priya Sharma", specialty: "Neurology", currentToken: 7, totalWaiting: 4, avgTime: 20, diseasesHandled: ["DIS_MIGRAINE"] },
  { doctorId: "DR_SURESH", hospitalId: "HOSP_GOVT", name: "Dr. K. Suresh", specialty: "Cardiology", currentToken: 3, totalWaiting: 6, avgTime: 12, diseasesHandled: ["DIS_HEART_PALP", "DIS_CHEST_PAIN"] }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    console.log("Connecting to MongoDB...");
    
    // Seed demo users
    const demoUsers = [
      { name: 'Demo Patient', email: 'demo@patient.com', password: 'password', role: 'patient', isVerified: true, isActive: true },
      { name: 'Demo Admin', email: 'admin@hospital.com', password: 'password', role: 'admin', isVerified: true, isActive: true }
    ];

    for (const userData of demoUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (!existing) {
        await User.create(userData);
        console.log("Created demo user: " + userData.email);
      } else {
        console.log("Demo user already exists: " + userData.email);
      }
    }

    await Hospital.deleteMany();
    await Doctor.deleteMany();

    await Hospital.insertMany(mockHospitals);
    console.log("Seeded Hospitals into Geospatial map successfully!");

    await Doctor.insertMany(mockDoctors);
    console.log("Seeded Doctors Registry successfully!");

    console.log("Database initialization complete!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed: " + err.message);
    process.exit(1);
  }
};

seedDatabase();