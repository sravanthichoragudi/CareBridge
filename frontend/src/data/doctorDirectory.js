// 🩺 Clean, Static Source of Truth for Clinical Staff Roster Configuration
export const MASTER_DOCTORS_DATA = [
  { 
    id: "DR_ANAND", 
    name: "Dr. Anand Kumar", 
    specialty: "Cardiology & Vascular Health", 
    diseasesHandled: ["DIS_HEART_PALP", "DIS_CHEST_PAIN", "DIS_HIGH_BP", "DIS_FEVER"]
  },
  { 
    id: "DR_SNEHA", 
    name: "Dr. Sneha Reddy", 
    specialty: "Pulmonology & Respiratory", 
    diseasesHandled: ["DIS_COUGH", "DIS_ASTHMA", "DIS_BREATH", "DIS_FEVER"]
  },
  { 
    id: "DR_VIVEK", 
    name: "Dr. Vivek Sharma", 
    specialty: "Neurology & Spine", 
    diseasesHandled: ["DIS_MIGRAINE", "DIS_VERTIGO", "DIS_FEVER"]
  },
  { 
    id: "DR_KIRAN", 
    name: "Dr. Kiran Rao", 
    specialty: "General Medicine & Triage", 
    diseasesHandled: [
      "DIS_HEART_PALP", "DIS_CHEST_PAIN", "DIS_HIGH_BP", 
      "DIS_COUGH", "DIS_ASTHMA", "DIS_BREATH", 
      "DIS_MIGRAINE", "DIS_VERTIGO", "DIS_FEVER"
    ]
  }
];

// 🗣️ Dynamic Translation Matrix for High Accessibility (English & Telugu)
export const translations = {
  en: {
    dashboardTitle: "Real-Time Patient Telemetry Deck",
    waitEstimate: "Estimated Queue Delay",
    tokenAssigned: "Your Assigned Token",
    currentServing: "Currently Serving",
    intakeTitle: "1. Patient Intake Portal",
    fullNameLabel: "Full Patient Name",
    healthIdLabel: "Digital Health ID Code",
    symptomLabel: "Analyze Active Symptom Track",
    doctorLabel: "Select Routed Specialist",
    fallbackNote: "* Shared practitioners are automatically included as fallback triage nodes.",
    submitBtn: "Secure Live Intake Assignment ➔",
    viewAllPools: "-- View All Available Pools --",
    DIS_HEART_PALP: "[Cardiology] Heart Palpitations",
    DIS_CHEST_PAIN: "[Cardiology] Acute Chest Pain",
    DIS_HIGH_BP: "[Cardiology] High Blood Pressure",
    DIS_COUGH: "[Pulmonology] Severe Chronic Cough",
    DIS_ASTHMA: "[Pulmonology] Asthma / Wheezing",
    DIS_BREATH: "[Pulmonology] Shortness of Breath",
    DIS_MIGRAINE: "[Neurology] Chronic Migraine",
    DIS_VERTIGO: "[Neurology] Neural Dizziness & Vertigo",
    DIS_FEVER: "[General Medicine] High Fever & Chills"
  },
  te: {
    dashboardTitle: "నిజ-సమయ రోగి సమాచార డెక్",
    waitEstimate: "మీరు వేచి ఉండాల్సిన సమయం",
    tokenAssigned: "మీకు కేటాయించిన టోకెన్ నంబర్",
    currentServing: "ప్రస్తుతం పిలుస్తున్న నంబర్",
    intakeTitle: "1. రోగి నమోదు విభాగం (రిజిస్ట్రేషన్)",
    fullNameLabel: "రోగి పూర్తి పేరు",
    healthIdLabel: "డిజిటల్ హెల్త్ ఐడీ కోడ్ (ID)",
    symptomLabel: "మీకున్న ఆరోగ్య సమస్యను ఎంచుకోండి",
    doctorLabel: "అందుబాటులో ఉన్న డాక్టర్",
    fallbackNote: "* అత్యవసర परिस्थितियोंలో జనరల్ డాక్టర్లు కూడా మీకు సహాయం చేయడానికి అందుబాటులో ఉంటారు.",
    submitBtn: "టోకెన్ నంబర్ పొందండి ➔",
    viewAllPools: "-- అందుబాటులో ఉన్న అందరు డాక్టర్లు --",
    DIS_HEART_PALP: "[గుండె విభాగం] గుండె జడవడం / గుండె వేగంగా కొట్టుకోవడం",
    DIS_CHEST_PAIN: "[గుండె విభాగం] తీవ్రమైన ఛాతీ నొప్పి",
    DIS_HIGH_BP: "[గుండె విభాగం] రక్తపోటు (High BP)",
    DIS_COUGH: "[ఊపిరితిత్తుల విభాగం] దీర్ఘకాలిక తీవ్రమైన దగ్గు",
    DIS_ASTHMA: "[ఊపిరితిత్తుల విభాగం] ఆయాసం / అస్తమా",
    DIS_BREATH: "[ఊపిరితిత్తుల విభాగం] శ్వాస తీసుకోవడంలో ఇబ్బంది",
    DIS_MIGRAINE: "[నరాల విభాగం] తీవ్రమైన తలనొప్పి (మైగ్రేన్)",
    DIS_VERTIGO: "[నరాల విభాగం] కళ్ళు తిరగడం / వర్టిగో",
    DIS_FEVER: "[సాధారణ వైద్యం] తీవ్రమైన జ్వరం మరియు చలి"
  }
};