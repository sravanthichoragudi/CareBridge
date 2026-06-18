import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { fetchHospitals as loadHospitalsApi, fetchDoctorsByHospital, addDoctorToHospital, removeTeamMember } from '../services/api';
import { LogOut, Trash2, Plus } from 'lucide-react';

export default function HospitalManagementPage() {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialty: '',
    avgTime: 10
  });
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || (user.role !== 'hospital_manager' && user.role !== 'admin')) {
      navigate('/auth');
    } else {
      fetchHospitals();
    }
  }, [user, navigate]);

  const fetchHospitals = async () => {
    try {
      const data = await loadHospitalsApi();
      setHospitals(data);
      if (data.length > 0) {
        setSelectedHospital(data[0]);
        fetchDoctors(data[0].hospitalId || data[0]._id);
      }
    } catch (err) {
      console.error('Error fetching hospitals:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDoctors = async (hospitalId) => {
    try {
      const data = await fetchDoctorsByHospital(hospitalId);
      setDoctors(data);
    } catch (err) {
      console.error('Error fetching doctors:', err);
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    
    if (!newDoctor.name || !newDoctor.specialty || !selectedHospital) {
      setMessage('Please fill all fields');
      return;
    }

    try {
      const data = await addDoctorToHospital({
        hospitalId: selectedHospital.hospitalId || selectedHospital._id,
        name: newDoctor.name,
        specialty: newDoctor.specialty,
        avgTime: parseInt(newDoctor.avgTime, 10),
        diseasesHandled: [],
        department: newDoctor.specialty
      });
      if (data?.success) {
        setMessage('Doctor added successfully');
        setNewDoctor({ name: '', specialty: '', avgTime: 10 });
        setShowAddDoctor(false);
        fetchDoctors(selectedHospital.hospitalId || selectedHospital._id);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data?.error || 'Failed to add doctor');
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  };

  const handleRemoveDoctor = async (doctorId) => {
    if (!window.confirm('Are you sure you want to remove this doctor?')) return;

    try {
      const data = await removeTeamMember({
        doctorId,
        reason: 'Removed by hospital manager'
      });
      if (data?.success) {
        setMessage('Doctor removed successfully');
        fetchDoctors(selectedHospital.hospitalId || selectedHospital._id);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data?.error || 'Failed to remove doctor');
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Hospital Management</h1>
            <p className="text-sm text-slate-600">Manage doctors and staff</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-md ${message.includes('Error') || message.includes('Failed') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Hospital Selection Sidebar */}
          <div className="bg-white rounded-lg shadow-sm p-4 border border-slate-200 h-fit">
            <h2 className="font-semibold text-slate-900 mb-4">Your Hospitals</h2>
            <div className="space-y-2">
              {isLoading ? (
                <p className="text-slate-600 text-sm">Loading...</p>
              ) : (
                hospitals.map((hospital) => (
                  <button
                    key={hospital.hospitalId || hospital._id}
                    onClick={() => {
                      setSelectedHospital(hospital);
                      fetchDoctors(hospital.hospitalId || hospital._id);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                      selectedHospital?.hospitalId === (hospital.hospitalId || hospital._id) ||
                      selectedHospital?._id === hospital._id
                        ? 'bg-blue-100 text-blue-900'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <p className="font-medium text-sm">{hospital.name}</p>
                    <p className="text-xs text-slate-600">{hospital.area}</p>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Doctors List */}
            {selectedHospital && (
              <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Doctors</h2>
                    <p className="text-sm text-slate-600 mt-1">{selectedHospital.name}</p>
                  </div>
                  <button
                    onClick={() => setShowAddDoctor(!showAddDoctor)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <Plus size={18} />
                    Add Doctor
                  </button>
                </div>

                {/* Add Doctor Form */}
                {showAddDoctor && (
                  <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <form onSubmit={handleAddDoctor} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Doctor Name
                          </label>
                          <input
                            type="text"
                            value={newDoctor.name}
                            onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Dr. John Doe"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Specialty
                          </label>
                          <input
                            type="text"
                            value={newDoctor.specialty}
                            onChange={(e) => setNewDoctor({ ...newDoctor, specialty: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="General Medicine"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Avg Time per Patient (mins)
                          </label>
                          <input
                            type="number"
                            value={newDoctor.avgTime}
                            onChange={(e) => setNewDoctor({ ...newDoctor, avgTime: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            min="1"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          Save Doctor
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddDoctor(false)}
                          className="px-4 py-2 bg-slate-300 text-slate-700 rounded-md hover:bg-slate-400 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Doctors List */}
                {doctors.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Name</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Specialty</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Queue</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Avg Time</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doctors.map((doctor) => (
                          <tr key={doctor.doctorId || doctor.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3 px-4 text-slate-900">{doctor.name}</td>
                            <td className="py-3 px-4 text-slate-600">{doctor.specialty}</td>
                            <td className="py-3 px-4 text-slate-600">{doctor.totalWaiting}</td>
                            <td className="py-3 px-4 text-slate-600">{doctor.avgTime} min</td>
                            <td className="py-3 px-4">
                              <button
                                onClick={() => handleRemoveDoctor(doctor.doctorId || doctor.id)}
                                className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors text-sm"
                              >
                                <Trash2 size={16} />
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-slate-600 text-center py-8">No doctors found. Add one to get started.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
