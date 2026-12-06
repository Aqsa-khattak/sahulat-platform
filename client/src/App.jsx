import React from 'react'
import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import LoginRegister from './pages/LoginRegister';
import CustomerDashboard from './pages/CustomerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AppShell() {
  const { user, loading } = useAuth();
  const [lang, setLang] = useState('en');
  const [darkMode, setDarkMode] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-amber-300 text-sm">
        Loading Sahulat...
      </div>
    );
  }

  return (
    <div
      dir={lang === 'ur' ? 'rtl' : 'ltr'}
      className={`min-h-screen transition-colors ${
        darkMode
          ? 'bg-gradient-to-b from-slate-950 via-indigo-950/30 to-slate-950 text-slate-100'
          : 'bg-slate-100 text-slate-900'
      }`}
    >
      <Navbar
        lang={lang}
        setLang={setLang}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <Routes>
        <Route
          path="/"
          element={
            !user ? (
              <LoginRegister lang={lang} />
            ) : user.role === 'Customer' ? (
              <Navigate to="/customer" replace />
            ) : user.role === 'Provider' ? (
              <Navigate to="/provider" replace />
            ) : (
              <Navigate to="/admin" replace />
            )
          }
        />
        <Route
          path="/customer"
          element={
            user?.role === 'Customer' ? (
              <CustomerDashboard lang={lang} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/provider"
          element={
            user?.role === 'Provider' ? (
              <ProviderDashboard lang={lang} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/admin"
          element={
            user?.role === 'Admin' ? (
              <AdminDashboard lang={lang} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppShell />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}