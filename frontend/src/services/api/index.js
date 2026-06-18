import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export const signin = async (email, password) => {
  const response = await api.post('/auth/signin', { email, password });
  return response.data;
};

export const signup = async (name, email, password, role = 'patient') => {
  const response = await api.post('/auth/signup', { name, email, password, role });
  return response.data;
};

export const fetchCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const fetchNearbyHospitals = async (lat, lon, radius = 15000) => {
  const response = await api.get('/hospitals/nearby', { params: { lat, lon, radius } });
  return response.data;
};

export const importNearbyHospitals = async (lat, lon, radius = 20000) => {
  const response = await api.post('/hospitals/import', { lat, lon, radius });
  return response.data;
};

export const fetchDoctorsByHospital = async (hospitalId, department) => {
  const response = await api.get('/doctors/filter', { params: { hospitalId, department } });
  return response.data;
};

export const fetchDoctorQueue = async (hospitalId, doctorId) => {
  const response = await api.get('/doctors/queue', { params: { hospitalId, doctorId } });
  return response.data;
};

export const fetchAdminDoctors = async (hospitalId) => {
  const response = await api.get('/doctors/filter', { params: { hospitalId } });
  return response.data;
};

export const fetchHospitals = async () => {
  const response = await api.get('/hospitals/all');
  return response.data;
};

export const fetchAdminStats = async () => {
  const response = await api.get('/admin/stats');
  return response.data;
};

export const createHospital = async (payload) => {
  const response = await api.post('/hospital-management/create', payload);
  return response.data;
};

export const addDoctorToHospital = async (payload) => {
  const response = await api.post('/hospital-management/add-doctor', payload);
  return response.data;
};

export const removeTeamMember = async (payload) => {
  const response = await api.post('/hospital-management/remove-member', payload);
  return response.data;
};

export const fetchHospitalStaff = async (hospitalId) => {
  const response = await api.get(`/hospital-management/staff/${hospitalId}`);
  return response.data;
};

export const registerPatient = async (payload) => {
  const response = await api.post('/patient/register', payload);
  return response.data;
};

export const registerEmergency = async (payload) => {
  const response = await api.post('/patient/emergency', payload);
  return response.data;
};

export const updateDoctorToken = async (doctorId, hospitalId) => {
  const response = await api.post('/admin/next-patient', { doctorId, hospitalId });
  return response.data;
};

export default api;
