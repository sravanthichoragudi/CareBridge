import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Activity, 
  Stethoscope, 
  ShieldAlert, 
  User, 
  LogOut,
  PlusCircle
} from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Patient Panel', path: '/patient', icon: Activity },
    { name: 'Hospital Management Panel', path: '/staff', icon: Stethoscope },
    { name: 'Admin Panel', path: '/admin', icon: ShieldAlert },
    { name: 'Profile', path: '/profile', icon: User }
  ];

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* 1. Header (Simple Professional Header) */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2">
          {/* Logo (Teal/Blue Heart Symbol) */}
          <div className="h-8 w-8 rounded bg-sky-600 flex items-center justify-center text-white">
            <Activity size={18} />
          </div>
          <div>
            <span className="font-bold text-base text-slate-900 tracking-tight">Care Bridge</span>
            <span className="text-[10px] text-sky-600 block leading-none font-medium">Smart Queue & Appointments</span>
          </div>
        </div>

        {/* User Menu */}
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900">{user?.name || 'Guest User'}</p>
            <p className="text-[10px] text-slate-500 capitalize">{user?.role || 'Patient'}</p>
          </div>
          <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs uppercase">
            {user?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </header>

      {/* 2. Sidebar + Main Content Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Simple Vertical Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
          <nav className="flex-1 px-3 py-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path || (item.path === '/patient' && currentPath === '/') || (item.path === '/dashboard' && currentPath === '/dashboard');
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.path)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-colors
                    ${isActive 
                      ? 'bg-sky-50 text-sky-700' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}
                  `}
                >
                  <Icon size={16} className={isActive ? 'text-sky-700' : 'text-slate-400'} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Logout button at bottom of sidebar */}
          <div className="p-3 border-t border-slate-150">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut size={16} className="text-rose-500" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Clean Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50 max-w-full">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}