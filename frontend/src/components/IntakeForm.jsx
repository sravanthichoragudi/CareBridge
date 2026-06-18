import React from 'react';

function IntakeForm({ 
  patientName, setPatientName, patientId, setPatientId,
  selectedSymptom, setSelectedSymptom, chosenDoctorId, setChosenDoctorId,
  doctorsMatrix, onSubmit, cardClass, lang, dictionary,
  nearbyHospitals, selectedHospital, setSelectedHospital
}) {
  const t = dictionary[lang] || dictionary.en;

  return (
    <div className={`p-6 rounded-2xl border transition-all duration-300 ${cardClass}`}>
      <h2 className="text-md font-bold font-mono tracking-wide text-cyan-400 mb-4 uppercase">
        {t.intakeHeader}
      </h2>
      
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Hospital */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Select Nearby Hospital</label>
          <select
            value={selectedHospital?.hospitalId || ''}
            onChange={(e) => {
              const selected = nearbyHospitals.find(h => h.hospitalId === e.target.value);
              setSelectedHospital(selected || null);
            }}
            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-slate-300 outline-none"
            required
          >
            <option value="">Choose a hospital within 10km</option>
            {nearbyHospitals.map(h => (
              <option key={h.hospitalId} value={h.hospitalId}>
                {h.name} • {h.address}
              </option>
            ))}
          </select>
        </div>

        {/* Name */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">{t.nameLabel}</label>
          <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)}
            className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-slate-200 outline-none" required />
        </div>

        {/* ID */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">{t.idLabel}</label>
          <input type="text" value={patientId} onChange={(e) => setPatientId(e.target.value)}
            className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-slate-200 outline-none" required />
        </div>

        {/* Symptom */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">{t.symptomLabel}</label>
          <select value={selectedSymptom} onChange={(e) => setSelectedSymptom(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-slate-300 outline-none">
            <option value="">{t.viewAll}</option>
            <option value="DIS_FEVER">Fever</option>
            <option value="DIS_COUGH">Cough</option>
            <option value="DIS_ASTHMA">Asthma</option>
            <option value="DIS_MIGRAINE">Migraine</option>
            <option value="DIS_HEART_PALP">Heart Palpitation</option>
          </select>
        </div>

        {/* Doctor */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">{t.doctorLabel}</label>
          <select
            value={chosenDoctorId}
            onChange={(e) => setChosenDoctorId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-slate-300 outline-none"
            disabled={!doctorsMatrix.length}
          >
            {!doctorsMatrix.length ? (
              <option value="">No doctors available for this hospital</option>
            ) : (
              <>
                <option value="">Choose a Doctor</option>
                {doctorsMatrix.map(d => (
                  <option key={d.doctorId || d.id} value={d.doctorId || d.id}>
                    {d.name} • {d.specialty} • Token {d.currentToken}/{d.totalWaiting}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>
        
        <button type="submit" className="w-full mt-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-xs font-black uppercase p-3.5 rounded-xl">
          {t.portalTitle}
        </button>
      </form>
    </div>
  );
}
export default IntakeForm;