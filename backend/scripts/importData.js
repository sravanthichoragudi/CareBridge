const { MongoClient } = require('mongodb');
const hospitals = require('./hospitals.json');
const doctors = require('./doctors.json');

async function runImport() {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('queuex_db');

    // 1. Insert Hospitals
    await db.collection('hospitals').insertMany(hospitals);
    console.log("Hospitals imported");

    // 2. Insert Doctors
    await db.collection('doctors').insertMany(doctors);
    console.log("Doctors imported");

    // 3. Create Geospatial Index for nearby search
    await db.collection('hospitals').createIndex({ location: "2dsphere" });
    console.log("Geo-index created");
    
  } finally {
    await client.close();
  }
}
runImport();