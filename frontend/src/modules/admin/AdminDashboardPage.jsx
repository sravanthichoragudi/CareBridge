import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchAdminStats, fetchHospitals, importNearbyHospitals } from '../../services/api';
import { 
  Building2, 
  Stethoscope, 
  Users, 
  Calendar,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Play
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    totalHospitals: 0,
    totalDoctors: 0,
    totalPatients: 0,
    activeTokens: 0,
    todaysAppointments: 0
  });
  
  const [hospitalsList, setHospitalsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);

  useEffect(() => {
    fetchStats();
    loadHospitals();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await fetchAdminStats();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  };

  const loadHospitals = async () => {
    try {
      const data = await fetchHospitals();
      setHospitalsList(data);
    } catch (err) {
      console.error('Fetch hospitals list error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOSMImport = async () => {
    setImportLoading(true);
    setImportResult(null);
    try {
      const data = await importNearbyHospitals(16.5061, 80.6480, 20000);
      if (data?.success) {
        setImportResult({
          success: true,
          message: `Successfully loaded ${data.importedCount} hospitals from OpenStreetMap Overpass API and generated clinic doctor schedules.`
        });
        fetchStats();
        loadHospitals();
      } else {
        setImportResult({
          success: false,
          message: data?.error || 'Failed to trigger OpenStreetMap service query.'
        });
      }
    } catch (err) {
      setImportResult({
        success: false,
        message: 'Request timeout: ' + err.message
      });
    } finally {
      setImportLoading(false);
    }
  };

  const metricCards = [
    { title: 'Registered Hospitals', value: stats.totalHospitals, icon: Building2 },
    { title: 'Available Doctors', value: stats.totalDoctors, icon: Stethoscope },
    { title: 'Patients Enrolled', value: stats.totalPatients, icon: Users },
    { title: "Today's Appointments", value: stats.todaysAppointments, icon: Calendar }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl font-bold text-slate-900">Admin Control Panel</h1>
        <p className="text-xs text-slate-500 mt-0.5">Manage health facilities and import OpenStreetMap telemetry coordinates.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white border border-slate-200 rounded p-5 flex items-center gap-4 shadow-sm">
              <div className="h-10 w-10 bg-slate-100 border border-slate-200 rounded flex items-center justify-center text-slate-500">
                <Icon size={20} />
              </div>
              <div>
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">{card.title}</span>
                <span className="text-2xl font-bold text-slate-900 font-mono block mt-0.5">{card.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Import Action form */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">OSM Synchronization</h2>
          
          <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Sync real clinic coordinates by calling Geoapify Places API. This automatically updates locations in Vijayawada and maps default doctor teams.
          </p>

          <div className="p-3 bg-slate-50 border border-slate-150 rounded font-mono text-[10px] text-slate-600 space-y-1.5">
            <div className="flex justify-between">
              <span>Center GPS:</span>
              <strong className="text-slate-800">16.5061° N, 80.6480° E</strong>
            </div>
            <div className="flex justify-between">
              <span>Radius Range:</span>
              <strong className="text-slate-800">20 Kilometers</strong>
            </div>
          </div>

          {importResult && (
            <div className={`p-3 rounded border text-xs leading-normal flex gap-2 ${
              importResult.success 
                ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                : 'bg-red-50 border-red-150 text-red-700'
            }`}>
              {importResult.success ? <CheckCircle2 size={14} className="shrink-0 mt-0.5" /> : <AlertTriangle size={14} className="shrink-0 mt-0.5" />}
              <span>{importResult.message}</span>
            </div>
          )}

          <button
            onClick={handleOSMImport}
            disabled={importLoading}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-4 bg-sky-650 hover:bg-sky-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs rounded border border-sky-600 transition-colors uppercase tracking-wider shadow-sm"
          >
            {importLoading ? (
              <>
                <Loader2 className="animate-spin" size={12} />
                Syncing Geoapify...
              </>
            ) : (
              <>
                <Play size={12} className="fill-current" />
                Sync Geoapify
              </>
            )}
          </button>
        </div>

        {/* Hospital Registry list - 2 cols */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">Registered Healthcare Facilities</h2>
          
          {isLoading ? (
            <div className="flex justify-center items-center py-6">
              <Loader2 className="animate-spin text-sky-600" size={20} />
            </div>
          ) : hospitalsList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Address</th>
                    <th className="py-2.5 px-3">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hospitalsList.map((hospital) => (
                    <tr key={hospital.hospitalId} className="hover:bg-slate-50 font-semibold text-slate-700">
                      <td className="py-2.5 px-3 text-slate-900">{hospital.name}</td>
                      <td className="py-2.5 px-3 text-slate-500 font-normal">{hospital.address}</td>
                      <td className="py-2.5 px-3 text-amber-600 font-mono">{hospital.rating || '4.2'} ★</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-400 text-xs py-4 text-center">No hospitals registered yet. Click sync to seed OSM data.</p>
          )}
        </div>
      </div>
    </div>
  );
}
