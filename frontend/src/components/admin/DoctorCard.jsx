import React from 'react';
import { Play, Clock, CheckCircle, Activity } from 'lucide-react';

export default function DoctorCard({ doctor, isDark, onNextToken, onView, isUpdating }) {
  const tokenProgress = doctor.totalWaiting ? Math.round((doctor.currentToken / doctor.totalWaiting) * 100) : 0;
  const isComplete = (doctor.currentToken ?? 0) >= (doctor.totalWaiting ?? 0);
  const isActive = !isComplete;

  return (
    <div className={`rounded-3xl border p-5 flex flex-col justify-between transition ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-400 font-bold">{doctor.specialty || 'General'}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-lg font-black truncate">{doctor.name || 'Unknown Doctor'}</span>
              <span className={`inline-flex h-2.5 w-2.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-slate-500'}`} />
            </div>
          </div>
          <span className="rounded-2xl bg-slate-800 px-3 py-1 text-[11px] uppercase text-slate-300">{doctor.doctorId || doctor._id || doctor.id}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 text-sm text-slate-400">
          <div className="rounded-3xl bg-slate-950/40 p-3">
            <p className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Serving</p>
            <p className="mt-2 text-2xl font-black text-slate-100">{doctor.currentToken ?? 0}</p>
          </div>
          <div className="rounded-3xl bg-slate-950/40 p-3">
            <p className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Queue</p>
            <p className="mt-2 text-2xl font-black text-slate-100">{doctor.totalWaiting ?? 0}</p>
          </div>
        </div>

        <div className="mb-4 text-sm text-slate-400">
          <p className="font-semibold text-slate-200">Estimated pace</p>
          <p>{doctor.avgTime ?? 12} min / patient</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-3xl bg-slate-950/40 p-3">
          <div className="flex items-center justify-between gap-3 text-xs uppercase text-slate-500">
            <span>Progress</span>
            <span>{tokenProgress}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-cyan-400" style={{ width: `${tokenProgress}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onView}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-[11px] font-semibold text-slate-100 transition hover:bg-slate-800"
          >
            <Activity size={14} /> View
          </button>
          <button
            type="button"
            onClick={onNextToken}
            disabled={isComplete || isUpdating}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-3 py-2 text-[11px] font-semibold transition ${isComplete || isUpdating ? 'bg-slate-700 text-slate-400 cursor-not-allowed border border-slate-800' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
          >
            {isUpdating ? <Clock size={14} /> : isComplete ? <CheckCircle size={14} /> : <Play size={14} />}
            {isComplete ? 'Complete' : isUpdating ? 'Updating' : 'Next Token'}
          </button>
        </div>
      </div>
    </div>
  );
}
