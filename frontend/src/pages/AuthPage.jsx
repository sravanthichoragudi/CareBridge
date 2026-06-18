import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2, AlertCircle, User, AlertTriangle } from 'lucide-react';
import { registerEmergency } from '../services/api';

export default function AuthPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emergencyError, setEmergencyError] = useState('');
  const [emergencyLoading, setEmergencyLoading] = useState(false);
  const [emergencySuccess, setEmergencySuccess] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      if (isSignup) {
        await signup(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestSOS = async () => {
    setEmergencyError('');
    setEmergencySuccess('');
    setEmergencyLoading(true);

    try {
      const response = await registerEmergency({
        userLat: 16.5061,
        userLon: 80.6480,
        symptom: 'Emergency'
      });

      if (response.success) {
        setEmergencySuccess('Emergency SOS activated. Nearest hospital has been alerted.');
      } else {
        setEmergencyError(response.error || 'Unable to dispatch SOS at this time.');
      }
    } catch (err) {
      setEmergencyError(err.response?.data?.error || err.message || 'Emergency request failed.');
    } finally {
      setEmergencyLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Care Bridge</h1>
          <p className="text-sm text-slate-500">Hospital queue & token management</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded text-sm text-red-700 flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 text-red-600" />
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Your name"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Password"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 text-white font-semibold rounded"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={14} />
                  {isSignup ? 'Creating account...' : 'Signing in...'}
                </>
              ) : (
                isSignup ? 'Create Account' : 'Sign In'
              )}
            </button>
          </form>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>{isSignup ? 'Already have an account?' : 'Need an account?'}</span>
            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setError('');
              }}
              className="text-sky-600 hover:text-sky-700 font-semibold"
            >
              {isSignup ? 'Sign In' : 'Sign Up'}
            </button>
          </div>

          <div className="mt-6 text-xs text-slate-500 space-y-3">
            <div className="rounded border border-rose-100 bg-rose-50 p-3">
              <div className="flex items-start gap-2 mb-2 text-rose-700 font-semibold">
                <AlertTriangle size={16} />
                <span>Emergency SOS (Guest)</span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">Trigger SOS routing to the nearest available hospital without signing in.</p>
              <div className="space-y-2">
                {emergencyError && <p className="text-[11px] text-red-700">{emergencyError}</p>}
                {emergencySuccess && <p className="text-[11px] text-emerald-700">{emergencySuccess}</p>}
                <button
                  type="button"
                  onClick={handleGuestSOS}
                  disabled={emergencyLoading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold rounded"
                >
                  {emergencyLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={14} />
                      Sending SOS...
                    </>
                  ) : (
                    'Trigger Emergency SOS'
                  )}
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              <p className="font-semibold text-slate-700">Demo credentials</p>
              <p>Patient: demo@patient.com / password</p>
              <p>Admin: admin@hospital.com / password</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
