import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, AlertTriangle } from 'lucide-react';

// 🏥 PVPSIT Base Station Location Coordinates Configuration
const HOSPITAL_GEO = {
  lat: 16.4877,
  lon: 80.6942,
  name: "PVPSIT Triage Base HQ"
};

// 📍 Live Presentation Mock Location Presets
const SIMULATED_LOCATIONS = [
  { id: "LOC_LIVE", name: "📡 Use Real Live Device GPS (Current Venue Room)", lat: null, lon: null },
  { id: "LOC_BENZ", name: "🚶 Simulating Patient near Benz Circle (~6.5 km)", lat: 16.5002, lon: 80.6490 },
  { id: "LOC_BUS",  name: "🚗 Simulating Patient at Vijayawada Bus Stand (~9.2 km)", lat: 16.5182, lon: 80.6191 },
  { id: "LOC_CROSS", name: "🏃 Simulating Patient at Kanuru Cross Roads (~1.1 km)", lat: 16.4815, lon: 80.6865 }
];

// 📐 Integrated Haversine Mathematical Engine
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

function getWalkingETA(distanceInKm) {
  return Math.ceil(distanceInKm * 12); // Pace matrix adjustment factor
}

export default function PatientDashboard({
  patientName,
  selectedHospital,
  trackingDoctor,
  myToken,
  liveDoctorToken,
  estimatedWait,
  pulseHeart,
  cardClass,
  lang
}) {
  const [selectedMockLocation, setSelectedMockLocation] = useState("LOC_CROSS"); 
  const [currentCoords, setCurrentCoords] = useState({ lat: 16.4815, lon: 80.6865 });
  const [computedDistance, setComputedDistance] = useState(0);
  const [walkingETA, setWalkingETA] = useState(0);
  const [calledNow, setCalledNow] = useState(false);

  useEffect(() => {
    const activePreset = SIMULATED_LOCATIONS.find(l => l.id === selectedMockLocation);
    
    if (activePreset && activePreset.id !== "LOC_LIVE") {
      setCurrentCoords({ lat: activePreset.lat, lon: activePreset.lon });
    } else {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          setCurrentCoords({ lat: position.coords.latitude, lon: position.coords.longitude });
        });
      }
    }
  }, [selectedMockLocation]);

  useEffect(() => {
    const target = selectedHospital?.location?.coordinates
      ? { lat: selectedHospital.location.coordinates[1], lon: selectedHospital.location.coordinates[0] }
      : { lat: HOSPITAL_GEO.lat, lon: HOSPITAL_GEO.lon };

    const dist = calculateDistance(
      currentCoords.lat,
      currentCoords.lon,
      target.lat,
      target.lon
    );
    setComputedDistance(dist);
    setWalkingETA(getWalkingETA(dist));
  }, [currentCoords, selectedHospital]);

  // Notify patient when their token is being served
  useEffect(() => {
    if (!myToken) return;
    // If the live doctor token is >= patient's token, notify
    if ((liveDoctorToken || 0) >= myToken) {
      setCalledNow(true);
      // Browser notification (optional)
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('Your token is being served', { body: `Token #${myToken} is now being served` });
      } else if (typeof Notification !== 'undefined' && Notification.permission !== 'denied') {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') new Notification('Your token is being served', { body: `Token #${myToken} is now being served` });
        });
      }
    }
  }, [liveDoctorToken, myToken]);

  // Handle translations locally for dashboard layout pieces
  const isTelugu = lang === 'te';
  const isHindi = lang === 'hi';

  let labelDistance = "Distance to PVPSIT Clinic";
  let labelETA = "Walking Travel Time";
  let labelLiveTelemetry = "Live Patient Telemetry Pipeline";

  if (isTelugu) {
    labelDistance = "హాస్పిటల్ నుండి దూరం";
    labelETA = "నడక సమయం (ETA)";
    labelLiveTelemetry = "లైవ్ పేషెంట్ టెలిమెట్రీ";
  } else if (isHindi) {
    labelDistance = "अस्पताल से दूरी";
    labelETA = "पैदल यात्रा का समय (ETA)";
    labelLiveTelemetry = "लाइव रोगी टेलीमेट्री";
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Simulator and recommendation removed per request */}

      {/* 🚀 TELEMETRY INTERACTION CARD */}
      <div className={`p-6 rounded-2xl border ${cardClass} shadow-xl relative overflow-hidden`}>
        <div className="absolute top-0 right-0 p-4 font-mono text-[10px] text-emerald-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> LIVE SYNC
        </div>

        <h2 className="text-sm font-black text-emerald-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Navigation size={16}/> {labelLiveTelemetry}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase mb-1">Selected Hospital</div>
            <div className="mt-1">
              <div className="text-sm font-black text-white">{selectedHospital?.name || 'No hospital selected'}</div>
              <div className="text-[11px] text-slate-400 mt-1">{selectedHospital?.address || 'Choose a hospital to view doctors'}</div>
            </div>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase mb-1">Doctor & Queue</div>
            <div className="mt-1">
              <div className="text-sm font-black text-white">{trackingDoctor?.name || 'Doctor not yet selected'}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                {trackingDoctor ? `${trackingDoctor.specialty} • Token ${trackingDoctor.currentToken}/${trackingDoctor.totalWaiting}` : 'Select a doctor and book appointment'}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase mb-1">Your Token</div>
            <div className="flex justify-between items-end mt-1">
              <div>
                <span className="text-[10px] text-slate-500 block">Assigned</span>
                <span className="text-xl font-black text-white">#{myToken}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">Serving Now</span>
                <span className="text-xl font-black text-cyan-400">#{liveDoctorToken}</span>
              </div>
            </div>
          </div>

          {/* Biometric Signal Loop removed per request */}

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-400">
              <MapPin size={20} />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">{labelDistance}</div>
              <div className="text-base font-black text-white mt-0.5">
                {computedDistance.toFixed(2)} <span className="text-xs text-slate-400">KM</span>
              </div>
              <span className="text-[9px] text-slate-500 block">Coords: {currentCoords.lat.toFixed(4)}, {currentCoords.lon.toFixed(4)}</span>
            </div>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400">
              <Navigation size={20} className="transform rotate-45" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">{labelETA}</div>
              <div className="text-base font-black text-amber-400 mt-0.5">
                ~ {walkingETA} <span className="text-xs text-slate-400">Minutes</span>
              </div>
              <span className="text-[9px] text-slate-500 block">Pace Velocity: 5 km/h</span>
            </div>
          </div>

        </div>

        {estimatedWait <= walkingETA && estimatedWait > 0 && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-[11px] text-rose-400 flex items-start gap-2 font-mono">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <div>
              <strong>
                {isTelugu && "హెచ్చరిక: వెంటనే బయలుదేరండి!"}
                {isHindi && "चेतावनी: तुरंत निकलें!"}
                {!isTelugu && !isHindi && "CRITICAL WARNING: Leave Now!"}
              </strong>
              <br />
              {isTelugu && `మీరు హాస్పిటల్ చేరుకోవడానికి పట్టే సమయం (${walkingETA} నిమిషాలు), డాక్టర్ క్యూ సమయం (${estimatedWait} నిమిషాలు) కంటే సమానంగా లేదా ఎక్కువగా ఉంది.`}
              {isHindi && `आपका यात्रा समय (${walkingETA} मिनट) आपके प्रतीक्षा समय (${estimatedWait} मिनट) के बराबर या उससे अधिक है।`}
              {!isTelugu && !isHindi && `Your calculated walking commute time (${walkingETA} mins) matches or exceeds your remaining doctor queue standby time (${estimatedWait} mins).`}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}