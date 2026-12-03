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
        style={{ background: `radial-gradient(120% 90% at 100% 0%, rgba(189,31,46,0.55) 0%, rgba(189,31,46,0) 60%), linear-gradient(180deg, rgba(21,23,27,0.82) 0%, rgba(21,23,27,0.94) 100%), url('/photo-students-smiling.jpg') center 40%/cover no-repeat` }}
      >
        {/* Subtle vignette overlay */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/[0.04]" />
          <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full bg-white/[0.04]" />
        </div>

        {/* Logo */}
        <div className="relative">
          <div className="flex items-center gap-3">
            <img src="/mascot.png" alt="" className="w-10 h-10 object-contain" />
            <div>
              <p className="font-display text-white font-semibold text-xl leading-none">Ascend</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-crimson-200 mt-1">Coach Portal</p>
            </div>
          </div>
        </div>

        {/* Center content */}
        <div className="relative space-y-8">
          <div>
            <h1 className="font-display text-[44px] font-semibold text-white leading-[1.08] tracking-tight text-balance">
              The #1 Congress camp in the country
            </h1>
            <p className="text-white/70 mt-4 text-lg leading-relaxed">
              Every TOC winner this decade has been part of Team Ascend. Track your recruiting, grow your impact.
            </p>
          </div>

          <div className="space-y-3">
            {[
              'Track every prospect and interaction',
              'See your referral earnings in real time',
              'Access scripts, pricing, and talking points',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-crimson flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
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
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <img src="/mascot.png" alt="" className="w-9 h-9 object-contain" />
          <div>
            <p className="font-display font-semibold text-ink text-lg">Ascend <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-crimson align-middle">Coach Portal</span></p>
          </div>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="font-display text-[28px] font-semibold text-ink tracking-tight">{mode === 'forgot' ? 'Set a new password' : 'Welcome back'}</h2>
            <p className="text-gray-500 text-sm mt-1">{mode === 'forgot' ? "We'll email you a link to choose one" : 'Sign in to your coach account'}</p>
          </div>

          <div className="card p-7 sm:p-8 shadow-lift">
            <form onSubmit={mode === 'forgot' ? handleForgot : handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-crimson-50 border border-crimson-100 text-crimson-dark text-sm px-4 py-3 rounded-lg flex items-start gap-2">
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
