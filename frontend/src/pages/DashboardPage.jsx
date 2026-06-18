import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { fetchAdminStats } from '../services/api';
import { 
  Building2, 
  Stethoscope, 
  Activity, 
  Calendar, 
  ArrowRight,
  Loader2
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalHospitals: 0,
    totalDoctors: 0,
    totalPatients: 0,
    activeTokens: 0,
    todaysAppointments: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await fetchAdminStats();
      if (data?.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const dashboardItems = [
    {
      title: 'Nearby Hospitals',
      value: stats.totalHospitals,
      description: 'Find real-world clinics and medical centers nearby.',
      icon: Building2,
      path: '/patient',
      buttonText: 'Find Hospitals'
    },
    {
      title: 'Available Doctors',
      value: stats.totalDoctors,
      description: 'Consult with clinical specialists matching your symptoms.',
      icon: Stethoscope,
      path: '/patient',
      buttonText: 'View Doctors'
    },
    {
      title: 'Active Tokens',
      value: stats.activeTokens,
      description: 'Real-time FIFO queue token pipelines currently waiting.',
      icon: Activity,
      path: '/staff',
      buttonText: 'Manage Queue'
    },
    {
      title: "Today's Appointments",
      value: stats.todaysAppointments,
      description: 'Check appointment records scheduled for today.',
      icon: Calendar,
      path: '/admin',
      buttonText: 'Monitor Panel'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Greeting Banner */}
      <div className="bg-white border border-slate-200 rounded p-6">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name || 'User'}</h1>
        <p className="text-slate-500 text-sm mt-1">
          Care Bridge connects real-world OpenStreetMap hospitals with a local FIFO queue triage system.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="animate-spin text-sky-600" size={32} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white border border-slate-200 rounded p-5 flex flex-col justify-between h-48 shadow-sm">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-semibold text-slate-500">{item.title}</span>
                    <Icon size={20} className="text-sky-600" />
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2 font-mono">{item.value}</p>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.description}</p>
                </div>
                <button
                  onClick={() => navigate(item.path)}
                  className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 mt-4 text-left w-fit transition-colors"
                >
                  {item.buttonText} <ArrowRight size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Helpful Telemetry Instructions */}
      <div className="bg-sky-50 border border-sky-100 rounded p-5 text-sm text-sky-850">
        <h2 className="font-bold text-sky-900">Quick Start Telemetry Check</h2>
        <ul className="list-disc list-inside mt-2 space-y-1 text-slate-700">
          <li>Go to the <strong>Admin Panel</strong> to import real-world hospitals using OpenStreetMap data.</li>
          <li>Once imported, go to the <strong>Patient Panel</strong> to allow location services, find the nearest hospital, pick a symptom, select a doctor, and generate a token.</li>
          <li>Use the <strong>Hospital Management Panel</strong> to view waitlines and call the next patient token.</li>
        </ul>
      </div>
    </div>
  );
}
