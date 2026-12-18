import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import SetupPassword from './pages/SetupPassword';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Resources from './pages/Resources';
import RecruitPage from './pages/RecruitPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"          element={<Login />} />
          <Route path="/setup-password" element={<SetupPassword />} />
          {/* Public: a coach's recruit page for families. No sign-in. */}
          <Route path="/r/:code"        element={<RecruitPage />} />
          {/* Public: the dashboard with made-up data (src/lib/demo.js). */}
          <Route path="/demo"           element={<ProtectedRoute coachOnly><Dashboard /></ProtectedRoute>} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute coachOnly>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resources"
            element={
              <ProtectedRoute>
                <Resources />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute ownerOnly>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
