const normalizeText = (value) => {
  if (!value) return '';
  return value.toString().trim().toLowerCase();
};

const symptomDepartmentMap = {
  'heart pain': 'Cardiology',
  'chest pain': 'Cardiology',
  'chest tightness': 'Cardiology',
  'palpitations': 'Cardiology',
  'migraine': 'Neurology',
  'headache': 'Neurology',
  'numbness': 'Neurology',
  'skin allergy': 'Dermatology',
  'rash': 'Dermatology',
  'itching': 'Dermatology',
  'fever': 'General Medicine',
  'flu': 'General Medicine',
  'cough': 'General Medicine',
  'cold': 'General Medicine',
  'joint pain': 'Orthopedics',
  'fracture': 'Orthopedics',
  'sprain': 'Orthopedics',
  'child health': 'Pediatrics',
  'pediatric': 'Pediatrics',
  'vaccination': 'Pediatrics'
};

export const mapSymptomToDepartment = (symptom) => {
  const normalized = normalizeText(symptom);
  for (const key of Object.keys(symptomDepartmentMap)) {
    if (normalized.includes(key)) {
      return symptomDepartmentMap[key];
    }
  }
  return '';
};

export const calculateTTT = (userCoords, hospital) => {
  if (!userCoords || !hospital?.location?.coordinates) {
    return { distance: '0.00', travelTime: 0, waitTime: 0, totalTime: 0 };
  }

  const R = 6371; // Earth radius in km
  const dLat = (hospital.location.coordinates[1] - userCoords.lat) * Math.PI / 180;
  const dLon = (hospital.location.coordinates[0] - userCoords.lon) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(userCoords.lat * Math.PI / 180) * Math.cos(hospital.location.coordinates[1] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const travelTime = (distance / 20) * 60;
  const waitTime = (hospital.currentQueue || 0) * 5;

  return {
    distance: distance.toFixed(2),
    travelTime: Math.round(travelTime),
    waitTime,
    totalTime: Math.round(travelTime + waitTime)
  };
};