import React, { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DoctorCard from './DoctorCard';
import PatientDetailModal from './PatientDetailModal';
import { fetchAdminDoctors, updateDoctorToken, fetchHospitals } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import AdminBlock from '../AdminBlock';

export default function AdminDashboard({ isDark }) {
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingIds, setUpdatingIds] = useState(new Set());
  const { token } = useAuth();
  const { socket } = useSocket();
  const [showCompactOps, setShowCompactOps] = useState(false);

  useEffect(() => {
    let active = true;

    fetchHospitals()
      .then((data) => {
        if (!active) return;
        setHospitals(data || []);
        if (data?.length) {
          setSelectedHospital(data[0]);
          return data[0];
        }
        return null;
      })
      .then(async (firstHospital) => {
        if (!active || !firstHospital) return;
        const data = await fetchAdminDoctors(firstHospital.hospitalId || firstHospital._id);
        if (active) setDoctors(data || []);
      })
      .catch(() => {
        if (active) setStatusMessage({ type: 'error', text: 'Unable to load hospital list.' });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!socket) return undefined;

    const handleQueueUpdate = (payload) => {
      if (Array.isArray(payload)) {
        setDoctors(payload);
        return;
      }

      if (payload && payload.doctorId) {
        setDoctors((previous) => previous.map((doctor) => {
          const key = doctor.doctorId || doctor._id || doctor.id;
          if (key === payload.doctorId) {
            return { ...doctor, currentToken: payload.newToken ?? doctor.currentToken };
          }
          return doctor;
        }));
      }
    };

    socket.on('queue_updated', handleQueueUpdate);
    return () => {
      socket.off('queue_updated', handleQueueUpdate);
    };
  }, [socket]);

  const handleNextPatient = async (doctor) => {
    const key = doctor._id || doctor.doctorId || doctor.id;
    setUpdatingIds((prev) => new Set(prev).add(key));

    setDoctors((previous) => previous.map((item) => {
      const itemKey = item._id || item.doctorId || item.id;
      if (itemKey === key) {
        return { ...item, currentToken: (item.currentToken ?? 0) + 1 };
      }
      return item;
    }));

    try {
      const hospitalIdToUse = selectedHospital?.hospitalId || selectedHospital?._id || doctor.hospitalId;
      const data = await updateDoctorToken(doctor.doctorId || doctor.id, hospitalIdToUse, token);
      const nextDoctor = data.doctor
        ? data.doctor
        : { ...doctor, currentToken: data.currentToken ?? doctor.currentToken };
      setDoctors((previous) => previous.map((item) => {
        const itemKey = item._id || item.doctorId || item.id;
        const targetKey = doctor._id || doctor.doctorId || doctor.id;
        return itemKey === targetKey ? nextDoctor : item;
      }));
      setStatusMessage({ type: 'success', text: `Advanced queue to token ${nextDoctor.currentToken}` });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: error?.response?.data?.error || 'Unable to advance the queue at this time.'
      });
      setDoctors((previous) => previous.map((item) => {
        const itemKey = item._id || item.doctorId || item.id;
        const targetKey = doctor._id || doctor.doctorId || doctor.id;
        if (itemKey === targetKey) {
          return { ...item, currentToken: Math.max(0, (item.currentToken ?? 1) - 1) };
        }
        return item;
      }));
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      window.setTimeout(() => setStatusMessage(null), 2800);
    }
  };

  const sortedDoctors = useMemo(() => {
    return [...doctors].sort((a, b) => {
      const left = (a.doctorId || a.id || '').toString();
      const right = (b.doctorId || b.id || '').toString();
      return left.localeCompare(right);
    });
  }, [doctors]);

  const handleHospitalChange = async (hospitalId) => {
    const hospital = hospitals.find((item) => item.hospitalId === hospitalId || item._id === hospitalId);
    setSelectedHospital(hospital);
    setIsLoading(true);

    try {
      const data = await fetchAdminDoctors(hospital?.hospitalId || hospital?._id || hospitalId);
      setDoctors(data || []);
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Unable to load doctors for selected hospital.' });
      setDoctors([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`max-w-7xl mx-auto px-4 py-6 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
      <div className={`mb-6 rounded-3xl border p-6 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-400 font-semibold">Clinical Operations</p>
            <h1 className="mt-3 text-3xl font-black">Admin Dashboard</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">Monitor doctor queues in real time and update tokens for the next patient.</p>
          </div>
          <div className={`rounded-3xl border px-5 py-4 text-sm ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex items-center gap-2 text-cyan-300 font-semibold">
              <ShieldCheck size={18} />
              <span>Live queue sync active</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500">
              <div className="rounded-2xl bg-slate-950/40 px-3 py-2">Doctors {doctors.length}</div>
              <div className="rounded-2xl bg-slate-950/40 px-3 py-2">{isLoading ? 'Loading…' : 'Ready'}</div>
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={() => setShowCompactOps(s => !s)} className="px-3 py-2 rounded-2xl bg-cyan-600 text-white text-sm">{showCompactOps ? 'Hide Compact Ops' : 'Show Compact Ops'}</button>
            </div>
            <div className="mt-4">
              <label className="block text-[10px] uppercase tracking-[0.35em] text-slate-500 mb-2">Hospital</label>
              <select
                value={selectedHospital?.hospitalId || ''}
                onChange={(e) => handleHospitalChange(e.target.value)}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none"
              >
                {hospitals.map((hospital) => (
                  <option key={hospital.hospitalId || hospital._id} value={hospital.hospitalId || hospital._id} className="bg-slate-950 text-slate-100">
                    {hospital.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className={`mb-6 rounded-2xl border p-4 text-sm ${statusMessage.type === 'error' ? 'bg-rose-950/20 border-rose-700 text-rose-200' : 'bg-emerald-950/20 border-emerald-700 text-emerald-200'}`}>
          {statusMessage.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {showCompactOps ? (
            <div className="lg:col-span-3">
              <AdminBlock isDark={isDark} hospitalId={selectedHospital?.hospitalId || selectedHospital?._id} socket={socket} />
            </div>
          ) : (
            sortedDoctors.map((doctor) => {
              const key = doctor._id || doctor.doctorId || doctor.id;
              return (
                <DoctorCard
                  key={key}
                  doctor={doctor}
                  isDark={isDark}
                  onNextToken={() => handleNextPatient(doctor)}
                  onView={() => setSelectedDoctor(doctor)}
                  isUpdating={updatingIds.has(key)}
                />
              );
            })
          )}
        </div>

        <div className={`rounded-3xl border p-6 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-3 mb-4">
            <Users size={18} className="text-cyan-400" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Live status</p>
              <h2 className="text-2xl font-black">Today’s flow</h2>
            </div>
          </div>
          <p className="text-sm leading-7 text-slate-500">Use this panel to call the next patient forward and keep round times accurate for the entire clinic.</p>
          <div className="mt-6 space-y-3 text-sm text-slate-400">
            <p>Updates are broadcast instantly to patients awaiting tokens through the live WebSocket channel.</p>
            <p>Click a doctor card for a quick patient-facing modal with queue details.</p>
          </div>
        </div>
      </div>

      <PatientDetailModal doctor={selectedDoctor} onClose={() => setSelectedDoctor(null)} />
    </div>
  );
}
