import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getStoredAuth, setStoredAuth, clearStoredAuth } from './api/client';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import CatalogPage from './pages/CatalogPage';
import OrderFormPage from './pages/OrderFormPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import OrderDetailPage from './pages/OrderDetailPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ProtectedLayout({ auth, allowedRole, onLogout, children }) {
  if (!auth?.token) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && auth.role !== allowedRole) {
    return (
      <Navigate
        to={auth.role === 'admin' ? '/admin/dashboard' : '/karyawan/dashboard'}
        replace
      />
    );
  }

  return (
    <div className="bg-kawung-pattern flex min-h-screen flex-col bg-sogan-50">
      <Navbar auth={auth} onLogout={onLogout} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-keraton-200/70 bg-white/80 py-4 text-center text-xs text-keraton-700">
        Ketring Kantor Yogyakarta • Sajian Hangat Kantor • Gateway Microservices{' '}
        <code className="text-keraton-900">http://localhost:8000</code>
      </footer>
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState(() => getStoredAuth());

  const handleLoginSuccess = (authData) => {
    setStoredAuth(authData);
    setAuth(authData);
  };

  const handleLogout = () => {
    clearStoredAuth();
    setAuth(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            auth?.token ? (
              <Navigate
                to={auth.role === 'admin' ? '/admin/dashboard' : '/karyawan/dashboard'}
                replace
              />
            ) : (
              <LoginPage onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        {/* Rute Wajib Karyawan */}
        <Route
          path="/karyawan/dashboard"
          element={
            <ProtectedLayout auth={auth} allowedRole="karyawan" onLogout={handleLogout}>
              <EmployeeDashboard auth={auth} />
            </ProtectedLayout>
          }
        />
        <Route
          path="/karyawan/katalog"
          element={
            <ProtectedLayout auth={auth} allowedRole="karyawan" onLogout={handleLogout}>
              <CatalogPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/karyawan/pesan"
          element={
            <ProtectedLayout auth={auth} allowedRole="karyawan" onLogout={handleLogout}>
              <OrderFormPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/karyawan/pesanan"
          element={
            <ProtectedLayout auth={auth} allowedRole="karyawan" onLogout={handleLogout}>
              <OrderHistoryPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/karyawan/pesanan/:orderId"
          element={
            <ProtectedLayout auth={auth} allowedRole="karyawan" onLogout={handleLogout}>
              <OrderDetailPage />
            </ProtectedLayout>
          }
        />

        {/* Rute Wajib Admin / UMKM */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedLayout auth={auth} allowedRole="admin" onLogout={handleLogout}>
              <AdminDashboardPage auth={auth} />
            </ProtectedLayout>
          }
        />

        {/* Default Redirect */}
        <Route
          path="*"
          element={
            <Navigate
              to={
                auth?.token
                  ? auth.role === 'admin'
                    ? '/admin/dashboard'
                    : '/karyawan/dashboard'
                  : '/login'
              }
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
