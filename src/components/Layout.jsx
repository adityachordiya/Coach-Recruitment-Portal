import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import Icon from './Icon';
import HelpBox from './HelpBox';
import { isDemo } from '../lib/demo';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const demo = isDemo();
  const home = demo ? '/demo' : '/dashboard';

  function handleLogout() {
    // A full load leaves the demo for good.
    if (demo) { window.location.href = '/login'; return; }
    logout();
    navigate('/login');
  }

  const initials = user
    ? (`${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}` || user.email?.[0] || '?').toUpperCase()
    : '?';

  // Any page can open the help box: window.dispatchEvent(new Event('portal:help'))
  useEffect(() => {
    const open = () => setHelpOpen(true);
    window.addEventListener('portal:help', open);
    return () => window.removeEventListener('portal:help', open);
  }, []);
  const isCoach = user?.role === 'coach' || !!user?.referral_code;

  return (
    <div className="min-h-screen bg-paper">

      <nav className="bg-white border-b border-[#d9d9d9] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

          {/* Logo: the shield from ascendspeech.org's own logo, then the name */}
          <Link to={isCoach ? home : '/admin'} className="flex items-center gap-3 shrink-0">
            <img src="/logo-mark.png" alt="Ascend Speech &amp; Debate" className="h-10 w-auto" />
            <span className="leading-none">
              <span className="block font-display text-[22px] font-semibold text-ink tracking-tight">Ascend</span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted mt-0.5">Coach Portal</span>
            </span>
          </Link>

          {/* Tabs */}
          <div className="hidden sm:flex items-stretch gap-1 h-full">
            {isCoach && <NavLink to={home} active={location.pathname === home}>Dashboard</NavLink>}
            <NavLink to="/resources" active={location.pathname === '/resources'}>Playbook</NavLink>
            {user?.role === 'owner' && (
              <NavLink to="/admin" active={location.pathname === '/admin'}>Admin</NavLink>
            )}
          </div>

          {/* Account */}
          <div className="flex items-center gap-2">
            {isCoach && (
              <button onClick={() => setHelpOpen(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-crimson px-2.5 py-1.5 rounded-lg hover:bg-crimson-50 transition-colors"
                title="Ask for help">
                <Icon name="help" className="w-4 h-4" />
                <span className="hidden md:inline">Ask for help</span>
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2.5 pr-2">
              <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center">
                <span className="text-white text-[11px] font-bold tracking-wide">{initials}</span>
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-ink">{user?.first_name ? `${user.first_name} ${user.last_name ?? ''}` : user?.email}</p>
                <p className="text-[11px] text-ink-muted font-mono">{user?.referral_code || (isCoach ? 'Preview' : 'Owner')}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-crimson transition-colors px-2.5 py-1.5 rounded-lg hover:bg-crimson-50"
              title="Sign out"
            >
              <Icon name="logout" className="w-4 h-4" />
              <span className="hidden md:inline">Sign out</span>
            </button>
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="sm:hidden p-2 rounded-lg hover:bg-gray-100 transition"
              aria-label="Menu"
            >
              <Icon name={menuOpen ? 'x' : 'menu'} className="w-5 h-5 text-ink-soft" />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="sm:hidden border-t border-black/[0.07] bg-white px-4 py-3 space-y-1">
            <div className="flex items-center gap-2.5 px-3 pb-3 mb-1 border-b border-gray-100">
              <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center">
                <span className="text-white text-[11px] font-bold">{initials}</span>
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-ink">{user?.first_name ? `${user.first_name} ${user.last_name ?? ''}` : user?.email}</p>
                <p className="text-[11px] text-ink-muted font-mono">{user?.referral_code || (isCoach ? 'Preview' : 'Owner')}</p>
              </div>
            </div>
            {isCoach && <MobileNavLink to={home} active={location.pathname === home} onClick={() => setMenuOpen(false)}>Dashboard</MobileNavLink>}
            <MobileNavLink to="/resources" active={location.pathname === '/resources'} onClick={() => setMenuOpen(false)}>Playbook</MobileNavLink>
            {user?.role === 'owner' && (
              <MobileNavLink to="/admin" active={location.pathname === '/admin'} onClick={() => setMenuOpen(false)}>Admin</MobileNavLink>
            )}
            {isCoach && (
              <button onClick={() => { setMenuOpen(false); setHelpOpen(true); }} className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-ink-soft hover:bg-gray-50">
                Ask for help
              </button>
            )}
            <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-ink-muted hover:bg-gray-50">
              Sign out
            </button>
          </div>
        )}
      </nav>

      {demo && (
        <div className="bg-ink text-white/85 text-xs sm:text-sm text-center px-4 py-2">
          <strong>Demo.</strong> Made-up coach and families. Click around: nothing you do here is saved or sent.
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      {isCoach && <HelpBox open={helpOpen} onClose={() => setHelpOpen(false)} />}
    </div>
  );
}

function NavLink({ to, active, children }) {
  return (
    <Link
      to={to}
      className={`relative flex items-center px-3.5 text-sm font-medium transition-colors duration-150 ${
        active
          ? 'text-ink after:absolute after:left-3 after:right-3 after:bottom-0 after:h-[2px] after:bg-crimson'
          : 'text-ink-muted hover:text-ink'
      }`}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({ to, active, children, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
        active ? 'bg-crimson-50 text-crimson' : 'text-ink-soft hover:bg-gray-50'
      }`}
    >
      {children}
    </Link>
  );
}
