const mongoose = require('mongoose');
const axios = require('axios');
const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const connectDB = require('../config/db');

// Helper to calculate realistic rating
const generateRating = () => parseFloat((Math.random() * 1.5 + 3.5).toFixed(1));

// Cache expiry: 24 hours in milliseconds
const CACHE_TTL = 24 * 60 * 60 * 1000;

// Dynamic fetch from Geoapify API with proximity bias
const fetchHospitalsFromGeoapifyAPI = async (lat, lon, radius = 20000) => {
  const apiKey = process.env.GEOAPIFY_API_KEY || process.env.VITE_GEOAPIFY_API_KEY;
  if (!apiKey) {
    throw new Error('Missing Geoapify API key');
  }

  try {
    const url = `https://api.geoapify.com/v2/places?categories=healthcare.hospital&bias=proximity:${lon},${lat}&filter=circle:${lon},${lat},${radius}&limit=50&apiKey=${apiKey}`;
    console.log(`[Geoapify Fetch] Requesting hospitals near [${lat}, ${lon}]`);

    const response = await axios.get(url, { timeout: 15000 });
    return response.data?.features || [];
  } catch (err) {
    console.error('[Geoapify Fetch] API error:', err.message);
    return [];
  }
};

// Check if cache exists and is fresh for a location
const getCachedHospitals = async (lat, lon, radius = 20000) => {
  try {
    const hash = `cache_${lat}_${lon}_${radius}`;
    const cache = await Hospital.findOne({ hospitalId: hash });
    
    if (cache && cache.cacheExpiry && new Date() < new Date(cache.cacheExpiry)) {
      console.log(`[Hospital Cache] Cache hit for [${lat}, ${lon}]`);
      return cache.cachedResults || [];
    }
    
    return null;
  } catch (err) {
    console.error('[Hospital Cache] Check error:', err.message);
    return null;
  }
};

// Store fetch results in cache
const setCachedHospitals = async (lat, lon, radius, features) => {
  try {
    const hash = `cache_${lat}_${lon}_${radius}`;
    const expiryTime = new Date(Date.now() + CACHE_TTL);
    
    await Hospital.findOneAndUpdate(
      { hospitalId: hash },
      {
        hospitalId: hash,
        osmId: `cache_${Date.now()}`,
        name: `Location Cache [${lat}, ${lon}]`,
        cachedResults: features,
        cacheExpiry: expiryTime,
        location: { type: 'Point', coordinates: [lon, lat] }
      },
      { upsert: true }
    );
    
    console.log(`[Hospital Cache] Cached ${features.length} hospitals for 24h`);
  } catch (err) {
    console.error('[Hospital Cache] Set error:', err.message);
  }
};

// Template doctor list to seed when hospitals are imported
const mockDoctorsTemplate = [
  { name: 'Dr. Ramesh Chandra', department: 'Cardiology', experience: 14 },
  { name: 'Dr. Sunita Rao', department: 'Neurology', experience: 10 },
  { name: 'Dr. Anitha Reddy', department: 'Orthopedics', experience: 8 },
  { name: 'Dr. Vikram Dev', department: 'Dermatology', experience: 12 },
  { name: 'Dr. Rajesh Kumar', department: 'General Medicine', experience: 16 },
  { name: 'Dr. Sneha Patil', department: 'Pediatrics', experience: 6 },
  { name: 'Dr. Priya Nair', department: 'Cardiology', experience: 18 },
  { name: 'Dr. Amit Verma', department: 'General Medicine', experience: 5 }
];

const importHospitalsFromGeoapify = async (lat = 16.5061, lon = 80.6480, radius = 20000) => {
  await connectDB();

  try {
    // Step 1: Check if data is cached and fresh
    let features = await getCachedHospitals(lat, lon, radius);
    
    if (!features) {
      // Step 2: If no cache, fetch from Geoapify API with proximity bias
      console.log('[Import Service] No cache found, fetching from Geoapify API...');
      features = await fetchHospitalsFromGeoapifyAPI(lat, lon, radius);
      
      if (features.length === 0) {
        console.warn('[Import Service] Geoapify returned no results, using fallback...');
        return { success: false, count: 0, message: 'No hospitals found in this area' };
      }
      
      // Cache the results for 24 hours
      await setCachedHospitals(lat, lon, radius, features);
    }
    
    console.log(`[Import Service] Processing ${features.length} hospitals`);

    let upsertCount = 0;

    for (const feature of features) {
      const props = feature.properties || {};
      const rawId = props.osm_id || props.place_id || feature.id || Math.floor(Math.random() * 1e9);
      const osmId = `geo_${String(rawId)}`;
      const name = props.name || `Geoapify Hospital ${osmId}`;

      const addressParts = [
        props.address_line1,
        props.address_line2,
        props.city,
        props.state,
        props.country
      ].filter(Boolean);
      let address = addressParts.join(', ');
      if (!address) {
        address = props.formatted || 'Vijayawada, Andhra Pradesh';
      }

      const phone = props.phone || props.phone_number || props.contact_phone || `+91 866 247 ${Math.floor(1000 + Math.random() * 9000)}`;
      const rating = generateRating();
      const coordinates = feature.geometry?.coordinates || [lon, lat];
      const longitude = coordinates[0];
      const latitude = coordinates[1];

      if (latitude == null || longitude == null) continue;

      const hospitalId = `HOSP_${osmId}`;

      const hospitalDoc = {
        hospitalId,
        osmId,
        name,
        address,
        phone,
        rating,
        location: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        status: 'active',
        area: props.city || 'Vijayawada',
        departments: ['Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'General Medicine', 'Pediatrics']
      };

      await Hospital.findOneAndUpdate(
        { osmId },
        { $set: hospitalDoc },
        { upsert: true, returnDocument: 'after' }
      );

      upsertCount++;

      const existingDoctorsCount = await Doctor.countDocuments({ hospitalId });
      if (existingDoctorsCount === 0) {
        console.log(`[Import Service] Seeding mock doctors for hospital: ${name}`);
        const doctorsToSeed = mockDoctorsTemplate.map((doc, idx) => ({
          doctorId: `DR_${osmId}_${idx + 1}`,
          hospitalId,
          name: doc.name,
          department: doc.department,
          experience: doc.experience,
          availability: Math.random() > 0.15,
          queueCount: 0,
          currentToken: 0,
          totalWaiting: 0,
          avgTime: Math.floor(Math.random() * 10) + 10
        }));

        await Doctor.insertMany(doctorsToSeed);
      }
    }

    console.log(`[Import Service] Successfully imported/updated ${upsertCount} hospitals`);
    return { success: true, count: upsertCount };
  } catch (error) {
    console.error('[Import Service] Error importing hospitals:', error);
    throw error;
  }
};

// Dynamic hospital lookup by patient location (with caching)
const findNearbyHospitalsWithDynamicFetch = async (lat, lon, radius = 20000) => {
  await connectDB();
  
  try {
    // Try cache first
    let cachedFeatures = await getCachedHospitals(lat, lon, radius);
    
    if (!cachedFeatures) {
      // Fetch from API if no cache
      console.log('[Dynamic Lookup] Fetching hospitals from Geoapify for location:', lat, lon);
      cachedFeatures = await fetchHospitalsFromGeoapifyAPI(lat, lon, radius);
      
      if (cachedFeatures.length > 0) {
        await setCachedHospitals(lat, lon, radius, cachedFeatures);
      }
    }
    
    // Now import/upsert these hospitals into MongoDB
    let hospitalsInDB = [];
    
    for (const feature of cachedFeatures) {
      const props = feature.properties || {};
      const rawId = props.osm_id || props.place_id || feature.id || Math.floor(Math.random() * 1e9);
      const osmId = `geo_${String(rawId)}`;
      const name = props.name || `Geoapify Hospital ${osmId}`;
      const coordinates = feature.geometry?.coordinates || [lon, lat];
      const longitude = coordinates[0];
      const latitude = coordinates[1];
      
      if (latitude == null || longitude == null) continue;
      
      const hospitalId = `HOSP_${osmId}`;
      
      const hospitalDoc = await Hospital.findOneAndUpdate(
        { osmId },
        {
          hospitalId,
          osmId,
          name,
          address: props.formatted || `${props.city || 'Vijayawada'}`,
          phone: props.phone || `+91 866 247 ${Math.floor(1000 + Math.random() * 9000)}`,
          rating: generateRating(),
          location: { type: 'Point', coordinates: [longitude, latitude] },
          status: 'active',
          area: props.city || 'Vijayawada',
          departments: ['Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'General Medicine', 'Pediatrics']
        },
        { upsert: true, new: true }
      );
      
      hospitalsInDB.push(hospitalDoc);
      
      // Seed doctors if needed
      const existingDoctors = await Doctor.countDocuments({ hospitalId });
      if (existingDoctors === 0) {
        const doctorsToSeed = mockDoctorsTemplate.map((doc, idx) => ({
          doctorId: `DR_${osmId}_${idx + 1}`,
          hospitalId,
          name: doc.name,
          department: doc.department,
          experience: doc.experience,
          availability: Math.random() > 0.15,
          queueCount: 0,
          currentToken: 0,
          totalWaiting: 0,
          avgTime: Math.floor(Math.random() * 10) + 10
        }));
        
        await Doctor.insertMany(doctorsToSeed);
      }
    }
    
    console.log(`[Dynamic Lookup] Processed ${hospitalsInDB.length} hospitals`);
    return hospitalsInDB;
  } catch (error) {
    console.error('[Dynamic Lookup] Error:', error);
    return [];
  }
};

module.exports = { importHospitalsFromGeoapify, findNearbyHospitalsWithDynamicFetch };
