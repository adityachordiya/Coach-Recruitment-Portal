import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

export default function ProtectedRoute({ children, ownerOnly = false, coachOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (ownerOnly && user.role !== 'owner') return <Navigate to="/dashboard" replace />;
  // An owner account with no referral code recruits nobody, so it has no coach
  // dashboard. A coach account always gets one, code or not: a preview coach
  // (invited without a Referral Management row) sees the coach view with no code.
  if (coachOnly && user.role !== 'coach' && !user.referral_code) return <Navigate to="/admin" replace />;

  return children;
}
