import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { fetchHospitals as loadHospitalsApi, fetchDoctorsByHospital, fetchDoctorQueue, updateDoctorToken } from '../../services/api';
import { 
  Building2, 
  Play, 
  Users, 
  Loader2, 
  RefreshCw,
  Activity
} from 'lucide-react';

export default function HospitalStaffPage() {
  const { token } = useAuth();
  const { socket } = useSocket();
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [doctorQueues, setDoctorQueues] = useState({});
  const [isLoadingHospitals, setIsLoadingHospitals] = useState(true);
  const [isAdvancing, setIsAdvancing] = useState({});

  useEffect(() => {
    loadHospitals();
  }, []);

  // Live reload on Socket updates
  useEffect(() => {
    if (socket) {
      socket.on('queue_updated', (data) => {
        if (selectedHospital && data.hospitalId === selectedHospital.hospitalId) {
          fetchDoctors(selectedHospital.hospitalId);
        }
      });
    }
    return () => {
      if (socket) socket.off('queue_updated');
    };
  }, [socket, selectedHospital]);

  const loadHospitals = async () => {
    try {
      const data = await loadHospitalsApi();
      setHospitals(data);
      if (data.length > 0) {
        setSelectedHospital(data[0]);
        loadDoctors(data[0].hospitalId);
      }
    } catch (err) {
      console.error('Fetch hospitals error:', err);
    } finally {
      setIsLoadingHospitals(false);
    }
  };

  const loadDoctors = async (hospitalId) => {
    try {
      const data = await fetchDoctorsByHospital(hospitalId);
      setDoctors(data);
      data.forEach(doctor => {
        loadDoctorQueue(hospitalId, doctor.doctorId);
      });
    } catch (err) {
      console.error('Fetch doctors error:', err);
    }
  };

  const loadDoctorQueue = async (hospitalId, doctorId) => {
    try {
      const data = await fetchDoctorQueue(hospitalId, doctorId);
      setDoctorQueues(prev => ({
        ...prev,
        [doctorId]: {
          currentToken: data.currentToken,
          activePatientName: data.activePatientName,
          waitingQueue: data.waitingQueue || []
        }
      }));
    } catch (err) {
      console.error(`Fetch queue error for doctor ${doctorId}:`, err);
    }
  };

  const handleNextToken = async (doctorId) => {
    setIsAdvancing(prev => ({ ...prev, [doctorId]: true }));
    try {
      const data = await updateDoctorToken(doctorId, selectedHospital.hospitalId);
      if (data.success) {
        await loadDoctors(selectedHospital.hospitalId);
      } else {
        alert(data.error || 'Failed to advance queue');
      }
    } catch (err) {
      alert('Error advancing token: ' + err.message);
    } finally {
      setIsAdvancing(prev => ({ ...prev, [doctorId]: false }));
    }
  };

  const handleHospitalChange = (hospital) => {
    setSelectedHospital(hospital);
    fetchDoctors(hospital.hospitalId);
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="text-sky-600" /> Hospital Management Panel
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Monitor clinic queue queues, serve tokens, and check waiting list pipelines.</p>
        </div>

        <button
          onClick={() => selectedHospital && fetchDoctors(selectedHospital.hospitalId)}
          className="flex items-center gap-2 py-1.5 px-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded border border-slate-250 transition-colors shadow-sm"
        >
          <RefreshCw size={12} /> Refresh Board
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Hospital selector list */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-3 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
            Select Healthcare Center
          </h2>
          
          <div className="space-y-1">
            {isLoadingHospitals ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 py-4">
                <Loader2 className="animate-spin text-sky-600" size={14} /> Loading list...
              </div>
            ) : (
              hospitals.map((hospital) => {
                const isSelected = selectedHospital?.hospitalId === hospital.hospitalId;
                return (
                  <button
                    key={hospital.hospitalId}
                    onClick={() => handleHospitalChange(hospital)}
                    className={`
                      w-full text-left px-3 py-2 rounded text-xs transition-colors flex items-center gap-2.5 font-semibold
                      ${isSelected 
                        ? 'bg-sky-50 text-sky-700' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                    `}
                  >
                    <Building2 size={14} className={isSelected ? 'text-sky-700' : 'text-slate-400'} />
                    <div className="min-w-0">
                      <p className="truncate">{hospital.name}</p>
                      <p className="text-[10px] text-slate-450 mt-0.5 truncate font-normal">{hospital.area}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Doctors management grids */}
        <div className="lg:col-span-3 space-y-6">
          {selectedHospital ? (
            doctors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {doctors.map((doctor) => {
                  const queueInfo = doctorQueues[doctor.doctorId] || { currentToken: 0, activePatientName: 'None', waitingQueue: [] };
                  const isComplete = queueInfo.waitingQueue.length === 0;
                  const loading = isAdvancing[doctor.doctorId];

                  return (
                    <div 
                      key={doctor.doctorId}
                      className="bg-white border border-slate-200 p-5 rounded flex flex-col justify-between h-fit gap-4 shadow-sm"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <h3 className="font-bold text-slate-800 text-sm">{doctor.name}</h3>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                              {doctor.department}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1 text-sky-700 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded text-[10px] font-semibold">
                            <Users size={12} />
                            <span>{queueInfo.waitingQueue.length} in line</span>
                          </div>
                        </div>

                        {/* Serving Telemetrics */}
                        <div className="grid grid-cols-2 gap-2 text-center py-2 bg-slate-50 rounded border border-slate-150">
                          <div>
                            <span className="text-slate-500 text-[9px] uppercase font-bold block">Current Token</span>
                            <span className="text-xl font-bold text-sky-700 font-mono block mt-0.5">
                              {queueInfo.currentToken ? `#${queueInfo.currentToken}` : '--'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[9px] uppercase font-bold block">Patient Name</span>
                            <span className="text-slate-850 font-bold text-xs block truncate mt-1.5 px-2">
                              {queueInfo.activePatientName}
                            </span>
                          </div>
                        </div>

                        {/* Waiting Patients */}
                        <div className="space-y-1.5">
                          <h4 className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1">
                            <Activity size={10} /> Waiting Patients
                          </h4>
                          
                          {queueInfo.waitingQueue.length > 0 ? (
                            <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                              {queueInfo.waitingQueue.map((item, index) => (
                                <div 
                                  key={item.tokenNumber}
                                  className="flex items-center justify-between text-xs bg-slate-50/50 border border-slate-200 px-2.5 py-1.5 rounded"
                                >
                                  <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                                    <span className="h-4 w-4 rounded bg-slate-200 text-[9px] font-mono flex items-center justify-center text-slate-650">
                                      {index + 1}
                                    </span>
                                    <span className="truncate max-w-[100px]">{item.patientName}</span>
                                  </div>
                                  <span className="font-mono font-bold text-sky-600">#{item.tokenNumber}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[10px] text-slate-400 italic py-1">No pending patients.</p>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleNextToken(doctor.doctorId)}
                        disabled={isComplete || loading}
                        className={`
                          w-full flex items-center justify-center gap-1.5 py-2 px-4 rounded text-xs font-bold transition-colors border uppercase tracking-wider
                          ${isComplete 
                            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed' 
                            : 'bg-sky-650 hover:bg-sky-700 text-white border-sky-600'}
                        `}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="animate-spin" size={12} />
                            Calling...
                          </>
                        ) : (
                          <>
                            <Play size={12} className="fill-current" />
                            {isComplete ? 'Empty line' : 'Next Token'}
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-white border border-slate-200 rounded">
                <p className="text-slate-500 text-sm font-semibold">No doctors found in this facility.</p>
                <p className="text-slate-400 text-xs mt-0.5">Seed doctors or run data synchronization to configure clinics.</p>
              </div>
            )
          ) : (
            <p className="text-slate-500 text-xs text-center py-8">Select a clinic from the sidebar.</p>
          )}
        </div>
      </div>
    </div>
  );
}
