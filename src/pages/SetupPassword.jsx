import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { api } from '../lib/api';

export default function SetupPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const isReset = searchParams.get('reset') === '1';
  const { login } = useAuth();
  const navigate = useNavigate();

  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [error,     setError]     = useState('');
  const [loading,   setLoading]   = useState(false);

  if (!token) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="card p-8 max-w-sm w-full text-center shadow-md">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="font-semibold text-gray-900">This link is incomplete</p>
          <p className="text-gray-500 text-sm mt-1">Go to the <a href="/login" className="text-crimson font-medium">sign-in page</a> and use Forgot password to get a new one.</p>
        </div>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const { token: jwt, role } = await api.post('/api/auth/password', { token, password });
      await login(jwt);
      navigate(role === 'owner' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: `linear-gradient(180deg, rgba(21,23,27,0.55) 0%, rgba(21,23,27,0.85) 100%), url('/photo-students-smiling.jpg') center 40%/cover no-repeat` }}
      >
        <div className="relative">
          <img src="/logo-white.png" alt="Ascend Speech &amp; Debate" className="h-24 w-auto" />
        </div>
        <div className="relative">
          <h1 className="font-display text-[44px] font-semibold text-white leading-[1.08] tracking-tight">Set up your account</h1>
          <p className="text-white/70 mt-4 text-lg leading-relaxed">
            Choose a password, then you can start logging the families you bring to camp.
          </p>
        </div>
        <p className="relative text-white/40 text-xs">© 2026 Ascend Speech & Debate</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-paper">
        <div className="lg:hidden flex flex-col items-center mb-8">
          <img src="/logo.png" alt="Ascend Speech &amp; Debate" className="h-24 w-auto" />
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Coach Portal</p>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="font-display text-[28px] font-semibold text-ink tracking-tight">{isReset ? 'Choose a new password' : 'Set your password'}</h2>
            <p className="text-gray-500 text-sm mt-1">{isReset ? 'Then you go straight to your dashboard' : 'Choose a password to activate your account'}</p>
          </div>

          <div className="card p-7 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-crimson-50 border border-crimson-100 text-crimson-dark text-sm px-4 py-3 rounded-md flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </div>
              )}
              <div>
                <label className="label">New Password</label>
                <input type="password" required autoFocus value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input" placeholder="At least 8 characters" />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input type="password" required value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="input" placeholder="••••••••" />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm mt-2">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    Setting up…
                  </span>
                ) : 'Set Password & Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
