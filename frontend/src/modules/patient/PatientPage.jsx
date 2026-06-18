import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import {
  fetchNearbyHospitals,
  importNearbyHospitals,
  fetchDoctorsByHospital,
  fetchDoctorQueue,
  fetchHospitals as fetchAllHospitals,
  registerPatient,
  registerEmergency
} from '../../services/api';
import { mapSymptomToDepartment } from '../../utils/triageLogic.js';
import {
  MapPin,
  Clock,
  User,
  Phone,
  CheckCircle2,
  Loader2,
  MapPinOff,
  Activity,
  HeartPulse,
  Globe
} from 'lucide-react';

const translations = {
  en: {
    title: "Patient Consultation Router",
    subtitle: "Find nearby hospitals, select doctor specialties, and generate your queue token.",
    gpsStatus: "GPS Location Active",
    gpsAcquired: "GPS Coordinates Acquired",
    gpsDenied: "GPS Access Denied (Using Fallback)",
    gpsLocating: "Locating coordinates...",
    retry: "Retry",
    selectHospital: "1. Select Hospital",
    nearbyDistance: "Distance",
    rating: "Rating",
    noHospitals: "No nearby hospitals in the local registry.",
    noHospitalsSub: "Please go to the Admin Panel and import OSM hospitals to seed data.",
    selectDept: "2. Select Department & Symptoms",
    symptomFilter: "Symptom / Disease Filter",
    symptomPlaceholder: "Select Symptoms (Auto-maps to Specialty)",
    manualSpecialty: "Or Choose Department Directly",
    selectDoctor: "3. Select Doctor",
    recommended: "Recommended Sort",
    noDoctors: "No doctors matching selections found.",
    intakeCard: "Intake Triage Card",
    selectedHospital: "Selected Hospital",
    assignedSpecialist: "Assigned Specialist",
    contactPhone: "Contact Phone Number",
    phonePlaceholder: "Enter mobile number",
    generateToken: "Generate Queue Token",
    enteringPipeline: "Registering Token...",
    yourToken: "Your Queue Token",
    distance: "Distance",
    ahead: "Ahead",
    patients: "patients",
    estWait: "Est. Waiting Time",
    minutes: "minutes",
    registerAnother: "Register Another Token"
  },
  te: {
    title: "రోగి సంప్రదింపుల విభాగం",
    subtitle: "ఆసుపత్రులను కనుగొనండి, వైద్యులను ఎంచుకోండి మరియు టోకెన్లను పొందండి.",
    gpsStatus: "జీపీఎస్ యాక్టివ్‌గా ఉంది",
    gpsAcquired: "జీపీఎస్ కోఆర్డినేట్స్ లభించాయి",
    gpsDenied: "జీపీఎస్ యాక్సెస్ నిరాకరించబడింది",
    gpsLocating: "కోఆర్డినేట్స్ గుర్తిస్తున్నారు...",
    retry: "మళ్ళీ ప్రయత్నించండి",
    selectHospital: "1. ఆసుపత్రిని ఎంచుకోండి",
    nearbyDistance: "దూరం",
    rating: "రేటింగ్",
    noHospitals: "స్థానిక రిజిస్ట్రీలో ఆసుపత్రులు లేవు.",
    noHospitalsSub: "నిజమైన డేటాను పొందేందుకు అడ్మిన్ ప్యానెల్‌లో OSM ఆసుపత్రుల దిగుమతిని క్లిక్ చేయండి.",
    selectDept: "2. విభాగం & లక్షణాలను ఎంచుకోండి",
    symptomFilter: "లక్షణం / వ్యాధి ఫిల్టర్",
    symptomPlaceholder: "లక్షణాలను ఎంచుకోండి (విభాగానికి మ్యాప్ అవుతుంది)",
    manualSpecialty: "లేదా నేరుగా విభాగాన్ని ఎంచుకోండి",
    selectDoctor: "3. వైద్యుడిని ఎంచుకోండి",
    recommended: "సిఫార్సు చేయబడిన క్రమం",
    noDoctors: "ఎంపికలకు సరిపోయే వైద్యులు లేరు.",
    intakeCard: "రిజిస్ట్రేషన్ కార్డ్",
    selectedHospital: "ఎంచుకున్న ఆసుపత్రి",
    assignedSpecialist: "కేటాయించిన వైద్యుడు",
    contactPhone: "ఫోన్ నంబర్",
    phonePlaceholder: "మొబైल నంబర్ నమోదు చేయండి",
    generateToken: "క్యూ టోకెన్ పొందండి",
    enteringPipeline: "నమోదు అవుతోంది...",
    yourToken: "మీ క్యూ టోకెన్",
    distance: "దూరం",
    ahead: "ముందు ఉన్నారు",
    patients: "రోగులు",
    estWait: "అంచనా వేచి ఉండే సమయం",
    minutes: "నిమిషాలు",
    registerAnother: "మరొక టోకెన్ నమోదు చేయండి"
  },
  hi: {
    title: "रोगी परामर्श पोर्टल",
    subtitle: "अस्पताल खोजें, डॉक्टर चुनें और लाइव टोकन जनरेट करें।",
    gpsStatus: "जीपीएस सक्रिय है",
    gpsAcquired: "जीपीएस स्थान मिल गया",
    gpsDenied: "जीपीएस एक्सेस नहीं मिला (डिफ़ॉल्ट उपयोग हो रहा है)",
    gpsLocating: "स्थान खोजा जा रहा है...",
    retry: "पुनः प्रयास करें",
    selectHospital: "1. अस्पताल चुनें",
    nearbyDistance: "दूरी",
    rating: "रेटिंग",
    noHospitals: "आसपास कोई अस्पताल नहीं मिला।",
    noHospitalsSub: "वास्तविक डेटा के लिए एडमिन पैनल पर जाकर OSM अस्पताल आयात करें पर क्लिक करें।",
    selectDept: "2. विभाग और लक्षण चुनें",
    symptomFilter: "लक्षण / बीमारी फ़िल्टर",
    symptomPlaceholder: "लक्षण चुनें (विभाग अपने आप चुना जाएगा)",
    manualSpecialty: "या सीधे विभाग चुनें",
    selectDoctor: "3. डॉक्टर चुनें",
    recommended: "अनुशंसित क्रम",
    noDoctors: "कोई डॉक्टर उपलब्ध नहीं है।",
    intakeCard: "प्रवेश कार्ड",
    selectedHospital: "चयनित अस्पताल",
    assignedSpecialist: "चयनित डॉक्टर",
    contactPhone: "संपर्क फोन नंबर",
    phonePlaceholder: "मोबाइल नंबर दर्ज करें",
    generateToken: "टोकन जनरेट करें",
    enteringPipeline: "दर्ज किया जा रहा है...",
    yourToken: "आपका क्यू टोकन",
    distance: "दूरी",
    ahead: "आगे कतार में",
    patients: "मरीज",
    estWait: "अनुमानित प्रतीक्षा समय",
    minutes: "मिनट",
    registerAnother: "दूसरा टोकन जनरेट करें"
  }
};

export default function PatientPage() {
  const { user } = useAuth();
  const { socket } = useSocket();
  
  // Translation state
  const [lang, setLang] = useState('en');
  const t = translations[lang];

  // Geolocation states
  const [coords, setCoords] = useState(null);
  const [locationError, setLocationError] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  
  // Data selection states
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedDisease, setSelectedDisease] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  
  // Registration and result states
  const [patientPhone, setPatientPhone] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isEmergencyRegistering, setIsEmergencyRegistering] = useState(false);
  const [emergencyAlert, setEmergencyAlert] = useState('');
  const [tokenResult, setTokenResult] = useState(null);
  const [isLoadingHospitals, setIsLoadingHospitals] = useState(false);
  const [importingHospitals, setImportingHospitals] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [hasImportedNearby, setHasImportedNearby] = useState(false);

  // Departments list
  const departments = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Dermatology',
    'General Medicine',
    'Pediatrics'
  ];

  const symptomOptions = [
    'Heart Pain',
    'Chest Tightness',
    'Migraine',
    'Headache',
    'Skin Allergy',
    'Fever',
    'Cough',
    'Joint Pain',
    'Child Health',
    'Vaccination'
  ];

  const diseaseMappings = symptomOptions.map((name) => ({
    name,
    department: mapSymptomToDepartment(name)
  }));

  useEffect(() => {
    requestLocation();
  }, []);

  // Sync token state on real-time socket events
  useEffect(() => {
    if (socket) {
      socket.on('queue_updated', (data) => {
        if (selectedDoctor && data.doctorId === selectedDoctor.doctorId) {
          fetchDoctors(selectedHospital?.hospitalId, selectedDepartment);
          if (tokenResult && tokenResult.doctorId === selectedDoctor.doctorId) {
            updateLivePosition();
          }
        }
      });
    }
    return () => {
      if (socket) socket.off('queue_updated');
    };
  }, [socket, selectedDoctor, selectedHospital, selectedDepartment, tokenResult]);

  const loadHospitals = async (lat, lon) => {
    setIsLoadingHospitals(true);
    setImportMessage('');
    try {
      let data = [];
      if (lat && lon) {
        data = await fetchNearbyHospitals(lat, lon, 15000);
      } else {
        data = await fetchAllHospitals();
      }
      if (Array.isArray(data) && data.length === 0 && lat && lon && !hasImportedNearby) {
        setImportingHospitals(true);
        setImportMessage('Searching OpenStreetMap for nearby hospitals...');
        const importResult = await importNearbyHospitals(lat, lon, 20000);
        if (importResult.success) {
          setImportMessage(`Imported ${importResult.importedCount} hospitals from Overpass. Refreshing list...`);
          setHasImportedNearby(true);
          data = await fetchNearbyHospitals(lat, lon, 15000);
        } else {
          setImportMessage('Unable to import hospitals from OpenStreetMap at this time.');
        }
      }
      setHospitals(data || []);
      if (data?.length > 0) {
        setSelectedHospital(data[0]);
        if (selectedDepartment) {
          fetchDoctors(data[0].hospitalId, selectedDepartment);
        }
      }
    } catch (err) {
      console.error('Fetch hospitals error:', err);
      setImportMessage('Unable to load nearby hospitals. Please try again later.');
    } finally {
      setIsLoadingHospitals(false);
      setImportingHospitals(false);
    }
  };

  const requestLocation = () => {
    setIsLocating(true);
    setLocationError(false);
    if (!navigator.geolocation) {
      setLocationError(true);
      setIsLocating(false);
      loadHospitals(null, null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setCoords({ lat: latitude, lon: longitude });
        setIsLocating(false);
        loadHospitals(latitude, longitude);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLocationError(true);
        setIsLocating(false);
        loadHospitals(null, null);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const fetchDoctors = async (hospitalId, dept) => {
    if (!hospitalId || !dept) return;
    try {
      const data = await fetchDoctorsByHospital(hospitalId, dept);
      setDoctors(data);
      if (data.length > 0) {
        setSelectedDoctor(data[0]);
      } else {
        setSelectedDoctor(null);
      }
    } catch (err) {
      console.error('Fetch doctors error:', err);
    }
  };

  const handleHospitalChange = (hospital) => {
    setSelectedHospital(hospital);
    setSelectedDoctor(null);
    setTokenResult(null);
    if (selectedDepartment) {
      fetchDoctors(hospital.hospitalId, selectedDepartment);
    }
  };

  const handleDepartmentChange = (dept) => {
    setSelectedDepartment(dept);
    setSelectedDisease('');
    if (selectedHospital?.hospitalId) {
      fetchDoctors(selectedHospital.hospitalId, dept);
    }
    setTokenResult(null);
  };

  const handleDiseaseChange = (diseaseName) => {
    setSelectedDisease(diseaseName);
    const mappedDepartment = mapSymptomToDepartment(diseaseName);
    if (mappedDepartment) {
      setSelectedDepartment(mappedDepartment);
      if (selectedHospital?.hospitalId) {
        fetchDoctors(selectedHospital.hospitalId, mappedDepartment);
      }
    }
    setTokenResult(null);
  };

  const updateLivePosition = async () => {
    if (!tokenResult || !selectedHospital || !selectedDoctor) return;
    try {
      const data = await fetchDoctorQueue(selectedHospital.hospitalId, selectedDoctor.doctorId);
      const currentTokenNum = data.currentToken || 0;
      const waitingQueue = data.waitingQueue || [];
      const indexInQueue = waitingQueue.findIndex(q => q.tokenNumber === tokenResult.tokenNumber);
      
      let position = 0;
      if (indexInQueue !== -1) {
        position = indexInQueue;
      } else if (tokenResult.tokenNumber < currentTokenNum) {
        position = -1;
      }

      setTokenResult(prev => ({
        ...prev,
        patientsAhead: position >= 0 ? position : 0,
        estimatedWaitTime: position >= 0 ? position * (selectedDoctor?.avgTime || 10) : 0,
        status: position >= 0 ? 'waiting' : 'active'
      }));
    } catch (err) {
      console.error('Error updating live position:', err);
    }
  };

  const handleGenerateToken = async (e) => {
    e.preventDefault();
    if (!selectedHospital || !selectedDoctor || !selectedDepartment) {
      alert('Please select a hospital, department, and doctor.');
      return;
    }

    setIsRegistering(true);
    setEmergencyAlert('');
    try {
      const data = await registerPatient({
        name: user.name,
        phone: patientPhone || user.phone || '9999999999',
        patientId: user.id || user._id,
        doctorId: selectedDoctor.doctorId,
        hospitalId: selectedHospital.hospitalId || selectedHospital._id,
        department: selectedDepartment,
        symptom: selectedDisease || selectedDepartment,
        userLat: coords?.lat,
        userLon: coords?.lon
      });

      if (data.success) {
        setTokenResult(data);
      } else {
        alert(data.error || 'Failed to generate token');
      }
    } catch (err) {
      alert('Network failure registering queue: ' + err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleEmergencySOS = async () => {
    setEmergencyAlert('');
    setIsEmergencyRegistering(true);

    try {
      const data = await registerEmergency({
        userLat: coords?.lat,
        userLon: coords?.lon,
        phone: patientPhone || user.phone || '9999999999',
        symptom: selectedDisease || 'Emergency'
      });

      if (data.success) {
        const hospital = data.hospital || {};
        const emergencyHospital = {
          hospitalId: hospital.hospitalId,
          name: hospital.name,
          address: hospital.address,
          location: hospital.location,
          distance: data.distance
        };

        setSelectedHospital(emergencyHospital);
        setSelectedDepartment(data.department || selectedDepartment);
        setSelectedDoctor({
          doctorId: data.doctorId,
          name: data.doctorName,
          department: data.department || selectedDepartment,
          avgTime: data.avgTime,
          queueCount: data.patientsAhead || 0,
          availability: true
        });
        setTokenResult(data);
        setEmergencyAlert('Emergency SOS route activated. Proceed to the nearest facility immediately.');
        fetchDoctors(emergencyHospital.hospitalId, data.department || selectedDepartment);
      } else {
        setEmergencyAlert(data.error || 'Emergency registration failed.');
      }
    } catch (err) {
      setEmergencyAlert('Emergency request failed: ' + err.message);
    } finally {
      setIsEmergencyRegistering(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Telemetry */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-5 rounded">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HeartPulse className="text-sky-600" /> {t.title}
          </h1>
          <p className="text-slate-500 text-xs mt-1">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Language Selector */}
          <div className="flex items-center gap-1.5 border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 text-xs">
            <Globe size={14} className="text-slate-500" />
            <button onClick={() => setLang('en')} className={`px-1.5 py-0.5 rounded font-semibold ${lang === 'en' ? 'bg-sky-600 text-white' : 'text-slate-600'}`}>EN</button>
            <button onClick={() => setLang('te')} className={`px-1.5 py-0.5 rounded font-semibold ${lang === 'te' ? 'bg-sky-600 text-white' : 'text-slate-600'}`}>తెలుగు</button>
            <button onClick={() => setLang('hi')} className={`px-1.5 py-0.5 rounded font-semibold ${lang === 'hi' ? 'bg-sky-600 text-white' : 'text-slate-600'}`}>हिंदी</button>
          </div>

          {/* GPS Status */}
          <div className="flex items-center gap-2 border border-slate-200 px-3 py-1.5 rounded bg-slate-50 text-xs font-semibold">
            {isLocating ? (
              <>
                <Loader2 className="animate-spin text-sky-600" size={14} />
                <span className="text-slate-500">{t.gpsLocating}</span>
              </>
            ) : coords ? (
              <>
                <MapPin className="text-emerald-600" size={14} />
                <span className="text-emerald-600 font-bold">{t.gpsAcquired}</span>
              </>
            ) : (
              <>
                <MapPinOff className="text-orange-600" size={14} />
                <span className="text-orange-600">{t.gpsDenied}</span>
                <button onClick={requestLocation} className="text-sky-600 hover:text-sky-700 underline ml-1 font-bold">{t.retry}</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side Steps - 8 cols */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Step 1: Select Hospital */}
          <div className="bg-white border border-slate-200 p-5 rounded space-y-4">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="h-5 w-5 bg-sky-100 text-sky-700 rounded-full flex items-center justify-center text-xs">1</span>
              {t.selectHospital}
            </h2>

            {isLoadingHospitals ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-2">
                <Loader2 className="animate-spin text-sky-600" size={24} />
                <p className="text-slate-400 text-xs">{t.gpsLocating}</p>
              </div>
            ) : hospitals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {hospitals.map((hospital) => {
                  const isSelected = selectedHospital?.hospitalId === hospital.hospitalId;
                  return (
                    <button
                      key={hospital.hospitalId}
                      onClick={() => handleHospitalChange(hospital)}
                      className={`
                        text-left p-4 rounded border transition-all flex flex-col justify-between gap-2
                        ${isSelected 
                          ? 'border-sky-600 bg-sky-50/50' 
                          : 'border-slate-200 bg-white hover:border-slate-300'}
                      `}
                    >
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm">{hospital.name}</h3>
                        <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed line-clamp-1">{hospital.address}</p>
                      </div>
                      
                      <div className="flex justify-between items-center text-[10px] border-t border-slate-100 pt-2 w-full font-semibold">
                        <span className="text-slate-500 flex items-center gap-1">
                          <MapPin size={10} className="text-slate-400" />
                          {t.nearbyDistance}: {hospital.distance !== undefined ? `${hospital.distance} km` : 'N/A'}
                        </span>
                        <span className="text-amber-600">{t.rating}: {hospital.rating || '4.0'} ★</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 border border-dashed border-slate-200 rounded">
                <p className="text-slate-500 text-xs font-semibold">{t.noHospitals}</p>
                <p className="text-slate-400 text-[11px] mt-0.5">{t.noHospitalsSub}</p>
              </div>
            )}
          </div>

          {/* Step 2: Select Specialty / Symptom Mapping */}
          {selectedHospital && (
            <div className="bg-white border border-slate-200 p-5 rounded space-y-4">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <span className="h-5 w-5 bg-sky-100 text-sky-700 rounded-full flex items-center justify-center text-xs">2</span>
                {t.selectDept}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">{t.symptomFilter}</label>
                  <select
                    value={selectedDisease}
                    onChange={(e) => handleDiseaseChange(e.target.value)}
                    className="w-full bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded text-xs focus:outline-none focus:border-sky-500 font-semibold"
                  >
                    <option value="">{t.symptomPlaceholder}</option>
                    {symptomOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">{t.manualSpecialty}</label>
                  <select
                    value={selectedDepartment}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded text-xs focus:outline-none focus:border-sky-500 font-semibold"
                  >
                    {departments.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Select Doctor */}
          {selectedHospital && selectedDepartment && (
            <div className="bg-white border border-slate-200 p-5 rounded space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span className="h-5 w-5 bg-sky-100 text-sky-700 rounded-full flex items-center justify-center text-xs">3</span>
                  {t.selectDoctor}
                </h2>
                <span className="text-[9px] font-bold text-sky-700 uppercase tracking-wide bg-sky-50 border border-sky-100 px-2 py-0.5 rounded">
                  {t.recommended}
                </span>
              </div>

              {doctors.length > 0 ? (
                <div className="space-y-2">
                  {doctors.map((doctor) => {
                    const isSelected = selectedDoctor?.doctorId === doctor.doctorId;
                    return (
                      <button
                        key={doctor.doctorId}
                        type="button"
                        onClick={() => setSelectedDoctor(doctor)}
                        className={`
                          w-full text-left p-3 rounded border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3
                          ${isSelected 
                            ? 'border-sky-600 bg-sky-50/50' 
                            : 'border-slate-250 bg-white hover:border-slate-350'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded flex items-center justify-center font-bold text-xs border
                            ${isSelected ? 'bg-sky-600 text-white border-sky-500' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                            {doctor.name.replace('Dr. ', '').charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800 text-xs">{doctor.name}</h3>
                            <p className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span>{doctor.department}</span>
                              <span className="h-0.5 w-0.5 rounded-full bg-slate-400" />
                              <span>{doctor.experience} yrs experience</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-mono">
                          <span className="text-slate-500 text-[10px]">Queue: <strong className="text-slate-800">{doctor.queueCount || doctor.queueLength || 0} waiting</strong></span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-sans ${doctor.availability ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-150'}`}>
                            {doctor.status || (doctor.availability ? 'Available' : 'Busy')}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-400 text-xs text-center py-4">{t.noDoctors}</p>
              )}
            </div>
          )}
        </div>

        {/* Right Side Intake Card - 4 cols */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 p-5 rounded space-y-4">
            <h2 className="text-sm font-bold text-slate-800">{t.intakeCard}</h2>

            {!tokenResult ? (
              <form onSubmit={handleGenerateToken} className="space-y-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded text-xs space-y-3 font-semibold text-slate-700">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 font-medium">{t.selectedHospital}:</span>
                    <span className="text-slate-900 text-right truncate max-w-[150px]">{selectedHospital ? selectedHospital.name : '—'}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-slate-150 pt-2">
                    <span className="text-slate-500 font-medium">{t.assignedSpecialist}:</span>
                    <span className="text-slate-900 text-right truncate max-w-[150px]">{selectedDoctor?.name || tokenResult?.doctorName || '—'}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-500">{t.contactPhone}</label>
                  <div className="relative">
                    <Phone size={12} className="absolute left-3 top-3 text-slate-450" />
                    <input
                      type="tel"
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="w-full bg-white border border-slate-300 text-slate-700 pl-8 pr-3 py-2 rounded focus:outline-none focus:border-sky-500 text-xs font-bold font-mono"
                      required
                    />
                  </div>
                </div>

                {emergencyAlert && (
                  <div className="rounded border border-rose-100 bg-rose-50 p-3 text-xs text-rose-700">
                    {emergencyAlert}
                  </div>
                )}

                <button
                  type="button"
                  disabled
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-rose-300 text-white font-bold text-xs rounded border border-rose-300 cursor-not-allowed opacity-60"
                >
                  Emergency SOS is only available from the Login page
                </button>

                <button
                  type="submit"
                  disabled={!selectedHospital || !selectedDoctor || !selectedDepartment || isRegistering}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-sky-650 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-450 disabled:cursor-not-allowed text-white font-bold text-xs rounded transition-colors uppercase tracking-wider"
                >
                  {isRegistering ? (
                    <>
                      <Loader2 className="animate-spin" size={14} />
                      {t.enteringPipeline}
                    </>
                  ) : (
                    t.generateToken
                  )}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                {/* Generated Token showcase */}
                <div className="border border-sky-100 bg-sky-50/50 rounded p-5 text-center space-y-3">
                  <span className="text-slate-500 text-[10px] uppercase font-mono font-bold block">{t.yourToken}</span>
                  <span className="text-4xl font-extrabold text-sky-700 block font-mono">
                    #{tokenResult.tokenNumber}
                  </span>
                  <span className="text-slate-700 text-xs font-bold block mt-1">{tokenResult.doctorName}</span>
                </div>

                {/* Queue telemetry status */}
                <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                  <div className="border border-slate-200 bg-slate-50 p-2.5 rounded">
                    <span className="text-slate-500 text-[9px] uppercase font-bold block">Hospital</span>
                    <span className="text-slate-800 text-xs font-bold block mt-0.5">{tokenResult.hospitalName || selectedHospital?.name || '—'}</span>
                  </div>
                  <div className="border border-slate-200 bg-slate-50 p-2.5 rounded">
                    <span className="text-slate-500 text-[9px] uppercase font-bold block">Doctor</span>
                    <span className="text-slate-800 text-xs font-bold block mt-0.5">{tokenResult.doctorName || selectedDoctor?.name || '—'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                  <div className="border border-slate-200 bg-slate-50 p-2.5 rounded">
                    <span className="text-slate-500 text-[9px] uppercase font-bold block">{t.distance}</span>
                    <span className="text-slate-800 text-xs font-bold block mt-0.5">{tokenResult.distance != null ? `${tokenResult.distance} km` : '—'}</span>
                  </div>
                  <div className="border border-slate-200 bg-slate-50 p-2.5 rounded">
                    <span className="text-slate-500 text-[9px] uppercase font-bold block">{t.ahead}</span>
                    <span className="text-slate-800 text-xs font-bold block mt-0.5">{tokenResult.patientsAhead ?? 0} {t.patients}</span>
                  </div>
                </div>

                <div className="border border-slate-200 p-3.5 rounded flex items-center gap-3 bg-slate-50">
                  <Clock size={16} className="text-slate-400" />
                  <div className="text-xs font-semibold">
                    <span className="text-slate-500 text-[9px] uppercase font-bold block">{t.estWait}</span>
                    <span className="text-slate-800 text-xs font-bold block mt-0.5">{tokenResult.estimatedWaitTime ?? 0} {t.minutes}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                  <div className="border border-slate-200 bg-slate-50 p-2.5 rounded">
                    <span className="text-slate-500 text-[9px] uppercase font-bold block">Status</span>
                    <span className="text-slate-800 text-xs font-bold block mt-0.5">{tokenResult.queueStatus || 'Waiting'}</span>
                  </div>
                  <div className="border border-slate-200 bg-slate-50 p-2.5 rounded">
                    <span className="text-slate-500 text-[9px] uppercase font-bold block">Slot</span>
                    <span className="text-slate-800 text-xs font-bold block mt-0.5">{tokenResult.availableSlot || 'TBD'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setTokenResult(null)}
                  className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded border border-slate-200"
                >
                  {t.registerAnother}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
