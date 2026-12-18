import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { api } from '../lib/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  // 'signin' or 'forgot': the reset request lives on the same card.
  const [mode,     setMode]     = useState('signin');
  const [notice,   setNotice]   = useState('');

  async function handleForgot(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const { message } = await api.post('/api/auth/password', { email });
      setNotice(message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next) {
    setMode(next);
    setError('');
    setNotice('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, role } = await api.post('/api/auth/login', { email, password });
      await login(token);
      navigate(role === 'owner' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — brand */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: `linear-gradient(180deg, rgba(21,23,27,0.55) 0%, rgba(21,23,27,0.85) 100%), url('/photo-students-smiling.jpg') center 40%/cover no-repeat` }}
      >

        {/* Logo */}
        <div className="relative">
          <img src="/logo-white.png" alt="Ascend Speech &amp; Debate" className="h-24 w-auto" />
        </div>

        {/* Center content */}
        <div className="relative space-y-8">
          <div>
            <h1 className="font-display text-[44px] font-semibold text-white leading-[1.08] tracking-tight text-balance">
              The #1 Congress camp in the country
            </h1>
            <p className="text-white/70 mt-4 text-lg leading-relaxed">
              Every TOC winner this decade has been part of Team Ascend. This is where you track the families you bring to camp.
            </p>
          </div>

          <div className="space-y-3">
            {[
              'Log every family you talk to',
              'See what you have earned in referrals',
              'Scripts, pricing and camp details in one place',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="w-4 h-px bg-crimson-light shrink-0" />
                <span className="text-white/80 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative">
          <p className="text-white/40 text-xs">
            © 2026 Ascend Speech & Debate · University of the Pacific, Stockton CA · July 11–25, 2027
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-paper">
        {/* Mobile logo */}
        <div className="lg:hidden flex flex-col items-center mb-8">
          <img src="/logo.png" alt="Ascend Speech &amp; Debate" className="h-24 w-auto" />
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Coach Portal</p>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="font-display text-[28px] font-semibold text-ink tracking-tight">{mode === 'forgot' ? 'Set a new password' : 'Sign in'}</h2>
            <p className="text-gray-500 text-sm mt-1">{mode === 'forgot' ? "We'll email you a link to choose one" : 'Use the email Ascend sent your invite to'}</p>
          </div>

          <div className="card p-7 sm:p-8">
            <form onSubmit={mode === 'forgot' ? handleForgot : handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-crimson-50 border border-crimson-100 text-crimson-dark text-sm px-4 py-3 rounded-md flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </div>
              )}

              <div>
                <label className="label">Email</label>
                <input
                  type="email" required autoFocus
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="input" placeholder="you@example.com"
                />
              </div>

              {notice && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm px-4 py-3 rounded-lg">{notice}</div>
              )}

              {mode === 'signin' && (
              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Password</label>
                  <button type="button" onClick={() => switchMode('forgot')}
                    className="text-xs font-medium text-crimson hover:underline mb-1.5">
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password" required
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="input" placeholder="••••••••"
                />
              </div>
              )}

              <button
                type="submit" disabled={loading}
                className="btn-primary w-full py-2.5 text-sm mt-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    {mode === 'forgot' ? 'Sending…' : 'Signing in…'}
                  </span>
                ) : mode === 'forgot' ? 'Email me a link' : 'Sign in'}
              </button>
              {mode === 'forgot' && (
                <button type="button" onClick={() => switchMode('signin')}
                  className="w-full text-center text-sm text-ink-muted hover:text-ink">
                  Back to sign in
                </button>
              )}
            </form>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            New coach? Your invite email has the link to set up your account. If it expired, use Forgot password with the same email.
          </p>
        </div>
      </div>
    </div>
  );
}
