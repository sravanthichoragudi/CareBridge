import React from 'react';
import AuthPage from '../pages/AuthPage';
import DashboardPage from '../pages/DashboardPage';
import ProfilePage from '../pages/ProfilePage';
import PatientPage from '../modules/patient/PatientPage';
import HospitalStaffPage from '../modules/hospital-management/HospitalStaffPage';
import AdminDashboardPage from '../modules/admin/AdminDashboardPage';

export const appRoutes = [
  { path: '/auth', element: <AuthPage />, protected: false },
  { path: '/dashboard', element: <DashboardPage />, protected: true },
  { path: '/patient', element: <PatientPage />, protected: true },
  { path: '/staff', element: <HospitalStaffPage />, protected: true },
  { path: '/admin', element: <AdminDashboardPage />, protected: true },
  { path: '/profile', element: <ProfilePage />, protected: true }
];
