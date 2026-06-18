import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { appRoutes } from './routes/appRoutes.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import Layout from './components/layout/Layout.jsx';

function AppContent() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950 text-slate-400 font-mono text-xs">
        Spanning telemetry sync...
      </div>
    );
  }

  return (
    <Routes>
      {appRoutes.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={route.protected ? <ProtectedRoute element={<Layout>{route.element}</Layout>} /> : route.element}
        />
      ))}

      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/auth'} />} />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/auth'} />} />
    </Routes>
  );
}


export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}