import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Shield, CheckCircle2, UserCheck } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    // In MVP, we mock the local profile state update
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
          <User className="text-rose-500" /> Account Profile
        </h1>
        <p className="text-xs text-slate-500 mt-1">Review your registration details and system authentication credentials.</p>
      </div>

      {/* Profile Card */}
      <div className="bg-slate-900 border border-slate-850 p-6 md:p-8 rounded-2xl shadow-xl space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-800/60 pb-5">
          <div className="h-16 w-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center font-black text-2xl text-rose-500">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-100">{user?.name}</h2>
            <p className="text-xs text-slate-400 font-medium">Logged in via MERN authentication JWT pipeline</p>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Name Field */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase font-mono tracking-widest text-slate-400">
                Full Name
              </label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="text"
                  value={user?.name || ''}
                  className="w-full bg-slate-950 border border-slate-850 text-slate-400 pl-9 pr-4 py-3 rounded-xl focus:outline-none text-sm font-semibold cursor-not-allowed"
                  disabled
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase font-mono tracking-widest text-slate-400">
                Email Address
              </label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="email"
                  value={user?.email || ''}
                  className="w-full bg-slate-950 border border-slate-850 text-slate-400 pl-9 pr-4 py-3 rounded-xl focus:outline-none text-sm font-semibold cursor-not-allowed"
                  disabled
                />
              </div>
            </div>

            {/* Phone Field */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase font-mono tracking-widest text-slate-400">
                Contact Phone
              </label>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter contact number"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-9 pr-4 py-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-rose-500 text-sm font-semibold font-mono"
                />
              </div>
            </div>

            {/* Role Field */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase font-mono tracking-widest text-slate-400">
                Assigned System Role
              </label>
              <div className="relative">
                <Shield size={14} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="text"
                  value={user?.role || 'Patient'}
                  className="w-full bg-slate-950 border border-slate-850 text-slate-450 pl-9 pr-4 py-3 rounded-xl focus:outline-none text-sm font-semibold capitalize cursor-not-allowed font-sans"
                  disabled
                />
              </div>
            </div>
          </div>

          {isSaved && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 size={14} /> Profile details saved successfully (local cache synchronized).
            </div>
          )}

          <button
            type="submit"
            className="flex items-center justify-center gap-2 py-2.5 px-6 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition-all border border-slate-750"
          >
            <UserCheck size={14} />
            Save Profile Settings
          </button>
        </form>
      </div>
    </div>
  );
}
