import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ element }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 text-slate-400 font-mono text-xs">
        Connecting with Care Bridge auth nodes...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" />;
  }

  return element;
}
