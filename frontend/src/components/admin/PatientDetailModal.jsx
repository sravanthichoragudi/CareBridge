import React from 'react';
import { X, Clock, HeartPulse, MapPin } from 'lucide-react';

export default function PatientDetailModal({ doctor, onClose }) {
  if (!doctor) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-950 p-6 text-slate-100 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:bg-slate-800"
        >
          <X size={18} />
        </button>

        <div className="grid gap-6 sm:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-400 font-bold">Doctor details</p>
            <h2 className="mt-3 text-3xl font-black">{doctor.name || 'Clinician Overview'}</h2>
            <p className="mt-2 text-sm text-slate-400">Review the current queue state for this specialist and share updates with the care team.</p>
          </div>

          <div className="rounded-3xl bg-slate-900/90 p-4 text-sm text-slate-300">
            <p className="font-semibold text-slate-100">Current token</p>
            <p className="text-3xl font-black mt-1">{doctor.currentToken ?? 0}</p>
            <p className="mt-4 text-slate-400">Total waiting: {doctor.totalWaiting ?? 0}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 text-sm">
            <div className="flex items-center gap-2 text-cyan-400"><Clock size={16} /> <span className="uppercase text-[10px] tracking-[0.35em] font-semibold">Average</span></div>
            <p className="mt-3 text-2xl font-black">{doctor.avgTime ?? 12}m</p>
            <p className="text-slate-500 mt-2">Per patient</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 text-sm">
            <div className="flex items-center gap-2 text-cyan-400"><HeartPulse size={16} /> <span className="uppercase text-[10px] tracking-[0.35em] font-semibold">Status</span></div>
            <p className="mt-3 text-2xl font-black">{doctor.currentToken >= doctor.totalWaiting ? 'Settled' : 'Active'}</p>
            <p className="text-slate-500 mt-2">Queue pace live</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 text-sm">
            <div className="flex items-center gap-2 text-cyan-400"><MapPin size={16} /> <span className="uppercase text-[10px] tracking-[0.35em] font-semibold">Facility</span></div>
            <p className="mt-3 text-2xl font-black">{doctor.hospitalId || 'Unknown'}</p>
            <p className="text-slate-500 mt-2">Assigned clinic</p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">
          <p className="font-semibold text-slate-100">Queue guidance</p>
          <ul className="mt-3 space-y-2 list-disc pl-5">
            <li>Confirm the current token before calling the next patient.</li>
            <li>Use patient-facing dashboards to share live updates immediately.</li>
            <li>Keep the doctor load balanced across the facility queue.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
