import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchAdminDoctors, updateDoctorToken } from '../services/api';
import { Play, Users, Clock, CheckCircle } from 'lucide-react';
function AdminBlock({ isDark, hospitalId, socket }) {
  const { token } = useAuth();
  const [adminDoctors, setAdminDoctors] = useState([]);
  const [activeHospitalId, setActiveHospitalId] = useState(hospitalId || null);
  const [statusMessage, setStatusMessage] = useState(null);

  // 1. Fetch current live status of all clinical rosters for management review
  useEffect(() => {
    if (!activeHospitalId) return;
    fetchAdminDoctors(activeHospitalId)
      .then(data => setAdminDoctors(data))
      .catch(err => console.error("Error connecting administrative control channels:", err));
  }, [activeHospitalId]);

  useEffect(() => {
    if (hospitalId) setActiveHospitalId(hospitalId);
  }, [hospitalId]);

  useEffect(() => {
    if (!socket) return;
    const handler = (payload) => {
      if (Array.isArray(payload)) return setAdminDoctors(payload);
      if (payload && payload.doctorId) {
        setAdminDoctors(prev => prev.map(d => (d.doctorId === payload.doctorId ? { ...d, currentToken: payload.newToken } : d)));
      }
    };
    socket.on('queue_updated', handler);
    return () => socket.off('queue_updated', handler);
  }, [socket]);

  // 2. Trigger Next Patient Queue Sequence Progression Loop
  const handleNextPatient = async (doctorId) => {
    try {
      const data = await updateDoctorToken(doctorId, activeHospitalId);
      
      if (!data?.success) {
        setStatusMessage({ type: 'error', text: data?.error || data?.message || 'Unable to advance queue.' });
      } else {
        setStatusMessage({ type: 'success', text: `Success: ${data.message}` });
        const nextTokenValue = data.doctor?.currentToken ?? data.currentToken ?? 0;
        setAdminDoctors(prev => prev.map(d => (d.doctorId === doctorId || d.id === doctorId) ? { ...d, currentToken: nextTokenValue } : d));
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: "Critical system framework network timeout." });
    }

    // Auto-clear notification flashes after 3 seconds
    setTimeout(() => setStatusMessage(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto p-2 font-mono">
      <div className="mb-6 flex justify-between items-center bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div>
          <h1 className="text-sm font-bold text-slate-200">🛡️ Clinical Operations Command Panel</h1>
          <p className="text-[10px] text-slate-500 mt-0.5">Control facility throughput metrics and live dispatch queues</p>
        </div>
        <span className="text-[10px] bg-slate-950 text-emerald-400 border border-slate-800 px-3 py-1 rounded-full font-bold">
          NODE: VJA_CENTRAL_ACTIVE
        </span>
      </div>

      {statusMessage && (
        <div className={`mb-4 p-3 rounded-xl border text-xs font-bold transition-all ${statusMessage.type === 'error' ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'}`}>
          {statusMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {adminDoctors.map((doc) => {
          const isComplete = doc.currentToken >= doc.totalWaiting;
          return (
            <div key={doc.id || doc.doctorId} className="p-5 rounded-2xl border bg-slate-900/40 border-slate-800/80 text-slate-100 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-cyan-400 truncate">{doc.name}</h3>
                <p className="text-[10px] text-slate-500 uppercase mt-0.5">{doc.specialty}</p>
                
                <div className="grid grid-cols-2 gap-2 my-4 bg-slate-950/60 p-3 rounded-xl border border-slate-900">
                  <div className="text-center">
                    <span className="block text-[9px] text-slate-500 uppercase">Serving</span>
                    <span className="text-lg font-black text-slate-200">{doc.currentToken}</span>
                  </div>
                  <div className="text-center border-l border-slate-800">
                    <span className="block text-[9px] text-slate-500 uppercase">Total Line</span>
                    <span className="text-lg font-black text-slate-400">{doc.totalWaiting}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleNextPatient(doc.id || doc.doctorId)}
                disabled={isComplete}
                className={`w-full flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-wider p-2.5 rounded-xl border transition-all ${isComplete ? 'bg-slate-950 text-slate-600 border-slate-900 cursor-not-allowed' : 'bg-cyan-500 text-slate-950 border-cyan-400 hover:bg-cyan-400'}`}
              >
                {isComplete ? (
                  <><CheckCircle size={14} /> <span>Queue Clear</span></>
                ) : (
                  <><Play size={14} fill="currentColor" /> <span>Call Next Patient</span></>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdminBlock;