import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import { api } from '../lib/api';

export default function Admin() {
  const [coaches,     setCoaches]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [expandedId,  setExpandedId]  = useState(null);

  const [showInvite,  setShowInvite]  = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole,  setInviteRole]  = useState('coach');
  const [inviteMsg,   setInviteMsg]   = useState('');
  const [inviteErr,   setInviteErr]   = useState('');
  const [inviting,    setInviting]    = useState(false);

  // The last invite's link, shown when the email didn't go out (or to copy
  // into a text), and who it is for.
  const [inviteLink,  setInviteLink]  = useState(null);
  const [linkCopied,  setLinkCopied]  = useState(false);
  const [uninvited,   setUninvited]   = useState([]);
  const [invitingId,  setInvitingId]  = useState(null);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting,      setDeleting]      = useState(false);

  const loadCoaches = useCallback(async () => {
    try {
      const data = await api.get('/api/admin/coaches');
      setCoaches(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUninvited = useCallback(async () => {
    try {
      const data = await api.get('/api/admin/coaches?view=uninvited');
      setUninvited(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => { loadCoaches(); loadUninvited(); }, [loadCoaches, loadUninvited]);

  // Sends (or re-sends) an invite. Returns the server's answer; the setup
  // link always comes back so a coach can be onboarded by text if email fails.
  async function sendInvite(email, role = 'coach') {
    const data = await api.post('/api/auth/invite', { email, role });
    setInviteLink({ email, link: data.setup_link, sent: data.email_sent, message: data.message });
    setLinkCopied(false);
    loadCoaches();
    loadUninvited();
    return data;
  }

  async function inviteOne(key, email) {
    setInvitingId(key);
    setInviteErr('');
    try {
      await sendInvite(email);
    } catch (err) {
      setInviteErr(err.message);
      setInviteLink(null);
    } finally {
      setInvitingId(null);
    }
  }

  async function copyInviteLink() {
    if (!inviteLink?.link) return;
    try {
      await navigator.clipboard.writeText(inviteLink.link);
      setLinkCopied(true);
    } catch {
      setLinkCopied(false);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/api/admin/coaches/${confirmDelete.account_id}`);
      setConfirmDelete(null);
      loadCoaches();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  }

  async function handleInvite(e) {
    e.preventDefault();
    setInviteErr('');
    setInviteMsg('');
    setInviting(true);
    try {
      const { message, email_sent } = await sendInvite(inviteEmail, inviteRole);
      if (email_sent) setInviteMsg(message);
      setInviteEmail('');
      setInviteRole('coach');
      loadCoaches();
    } catch (err) {
      setInviteErr(err.message);
    } finally {
      setInviting(false);
    }
  }

  const totalOutreach  = coaches.reduce((s, c) => s + c.outreach_count,  0);
  const totalReferrals = coaches.reduce((s, c) => s + c.referral_count, 0);

  return (
    <Layout>
      {/* Header */}
      <div className="mb-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="eyebrow text-crimson">Owners only</p>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight mt-1">Coach recruiting</h1>
          <p className="text-ink-muted text-sm mt-1">Invite coaches and see how their outreach is turning into enrollments.</p>
        </div>
        <button
          onClick={() => { setShowInvite((v) => !v); setInviteMsg(''); setInviteErr(''); }}
          className={`self-start sm:self-auto text-sm px-4 py-2.5 ${showInvite ? 'btn-outline' : 'btn-primary'}`}
        >
          <Icon name={showInvite ? 'x' : 'plus'} className="w-4 h-4" />
          {showInvite ? 'Cancel' : 'Invite coach'}
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-sm w-full">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="font-bold text-gray-900 text-lg text-center mb-1">Remove coach?</h3>
            <p className="text-sm text-gray-500 text-center mb-6">
              This will permanently remove <span className="font-semibold text-gray-800">{confirmDelete.name}</span> and all their outreach entries.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className="flex-1 px-4 py-2.5 bg-crimson text-white rounded-lg text-sm font-semibold hover:bg-crimson-dark transition disabled:opacity-60">
                {deleting ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite Form */}
      {showInvite && (
        <div className="card p-6 mb-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-1">Invite a Coach</h2>
          <p className="text-xs text-gray-400 mb-4">Real coaches need their code in AscendOS → Referral Management first, so enrollments credit them; they show up below under Ready to invite. Any other email gets a preview account with no code, handy for seeing the coach view.</p>
          <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3 items-start">
            <input
              type="email" required autoFocus value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="coach@example.com"
              className="input flex-1"
            />
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="input sm:w-36">
              <option value="coach">Coach</option>
              <option value="owner">Owner</option>
            </select>
            <button type="submit" disabled={inviting}
              className="btn-primary px-5 py-2.5 text-sm whitespace-nowrap">
              {inviting ? 'Sending…' : 'Send Invite'}
            </button>
          </form>
          {inviteMsg && (
            <div className="mt-3 flex items-center gap-2 text-green-700 text-sm bg-green-50 border border-green-100 px-4 py-2.5 rounded-md">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {inviteMsg}
            </div>
          )}
          {inviteErr && (
            <div className="mt-3 text-red-600 text-sm bg-red-50 border border-red-100 px-4 py-2.5 rounded-md">{inviteErr}</div>
          )}
        </div>
      )}

      {/* The last invite's link: always available, front and centre when the email failed */}
      {inviteLink && (
        <div className={`card p-5 mb-6 border ${inviteLink.sent ? 'border-emerald-100' : 'border-amber-200 bg-amber-50/40'}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink text-sm">
                {inviteLink.sent ? `Invite emailed to ${inviteLink.email}` : `Email didn't send. Text or DM this link to ${inviteLink.email}`}
              </p>
              <p className="text-xs text-ink-muted mt-1 break-all font-mono">{inviteLink.link}</p>
              <p className="text-xs text-ink-muted mt-1">It works once and expires in 7 days.</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={copyInviteLink} className="btn-soft">
                <Icon name={linkCopied ? 'check' : 'copy'} className="w-3.5 h-3.5" />{linkCopied ? 'Copied' : 'Copy link'}
              </button>
              <button onClick={() => setInviteLink(null)} className="btn-soft" aria-label="Dismiss">
                <Icon name="x" className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {!showInvite && inviteErr && (
        <div className="mb-6 text-red-600 text-sm bg-red-50 border border-red-100 px-4 py-2.5 rounded-md">{inviteErr}</div>
      )}

      {/* Coaches in Referral Management who have no portal account yet */}
      {uninvited.length > 0 && (
        <div className="card shadow-sm overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-display text-lg font-semibold text-ink">Ready to invite</h2>
            <p className="text-xs text-ink-muted mt-0.5">Active coaches with a code but no portal account yet.</p>
          </div>
          <ul className="divide-y divide-gray-100">
            {uninvited.map((r) => (
              <li key={r.referrer_id} className="flex flex-wrap items-center gap-3 px-6 py-3">
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-ink">{r.first_name} {r.last_name}</span>
                  <span className="ml-2 text-[11px] font-mono font-semibold text-ink-soft bg-gray-100 px-2 py-0.5 rounded-md">{r.referral_code}</span>
                  <p className="text-xs text-ink-muted truncate">{r.email}</p>
                </div>
                <button onClick={() => inviteOne(r.referrer_id, r.email)} disabled={invitingId === r.referrer_id} className="btn-soft">
                  <Icon name="send" className="w-3.5 h-3.5" />{invitingId === r.referrer_id ? 'Inviting…' : 'Invite'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Summary Stats */}
      {!loading && coaches.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
          <StatCard label="Coaches" value={coaches.length} icon="users" />
          <StatCard label="Outreach logged" value={totalOutreach} icon="send" />
          <StatCard label="Enrollments" value={totalReferrals} icon="trophy" accent />
        </div>
      )}

      {/* Coaches Table */}
      <div className="card shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-display text-lg font-semibold text-ink">All coaches</h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-400">Loading coaches…</p>
          </div>
        ) : coaches.length === 0 ? (
          <div className="text-center py-16 px-6">
            <div className="w-12 h-12 rounded-full bg-navy-50 text-navy flex items-center justify-center mx-auto mb-3"><Icon name="users" className="w-5 h-5" /></div>
            <p className="font-medium text-gray-700">No coaches yet</p>
            <p className="text-sm text-gray-400 mt-1">Invite a coach to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {coaches.map((coach) => (
              <CoachRow
                key={coach.account_id}
                coach={coach}
                expanded={expandedId === coach.account_id}
                onToggle={() => setExpandedId((id) => (id === coach.account_id ? null : coach.account_id))}
                onDelete={() => setConfirmDelete({ account_id: coach.account_id, name: `${coach.first_name} ${coach.last_name}` })}
                onResend={() => inviteOne(coach.account_id, coach.email)}
                resending={invitingId === coach.account_id}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ label, value, icon, accent = false }) {
  return (
    <div className="card p-4 sm:p-5 relative overflow-hidden min-w-0">
      <div className={`absolute inset-x-0 top-0 h-[3px] ${accent ? 'bg-crimson' : 'bg-navy'}`} />
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow truncate">{label}</p>
        <Icon name={icon} className="w-4 h-4 text-ink-muted shrink-0 hidden sm:block" />
      </div>
      <p className={`num text-3xl sm:text-[34px] font-semibold mt-2 ${accent ? 'text-crimson' : 'text-ink'}`}>{value}</p>
    </div>
  );
}

function CoachRow({ coach, expanded, onToggle, onDelete, onResend, resending }) {
  const inviteExpired = coach.invite_pending && coach.invite_expires_at && new Date(coach.invite_expires_at) < new Date();
  const lastActive = coach.last_active
    ? new Date(coach.last_active).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'n/a';
  const lastLogin = coach.last_login_at
    ? new Date(coach.last_login_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'n/a';

  const initials = `${coach.first_name?.[0] ?? ''}${coach.last_name?.[0] ?? ''}`.toUpperCase();

  return (
    <div>
      <div className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-navy-50 flex items-center justify-center shrink-0">
          <span className="text-navy text-xs font-bold">{initials}</span>
        </div>

        {/* Name & info (clickable to expand) */}
        <button onClick={onToggle} className="flex-1 min-w-0 text-left">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900">{coach.first_name} {coach.last_name}</span>
            {coach.role === 'owner' && (
              <span className="badge bg-ink text-white ring-ink">Owner</span>
            )}
            <span className="text-[11px] font-mono font-semibold text-ink-soft bg-gray-100 px-2 py-0.5 rounded-md">{coach.referral_code}</span>
            {coach.invite_pending && (
              <span className={`badge ${inviteExpired ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-gray-50 text-gray-600 ring-gray-200'}`}>
                {inviteExpired ? 'Invite expired' : 'Invite pending'}
              </span>
            )}
          </div>
        </button>

        {/* Stats */}
        <div className="hidden sm:flex items-center gap-6 text-sm shrink-0">
          <Stat label="Enrolled"      value={coach.referral_count} color={coach.referral_count > 0 ? 'text-crimson font-semibold' : 'text-ink-muted'} />
          <Stat label="Outreach"      value={coach.outreach_count} color={coach.outreach_count > 0 ? 'font-semibold' : 'text-ink-muted'} />
          <Stat label="Last Login"    value={lastLogin}   mono={false} />
          <Stat label="Last Outreach" value={lastActive}  mono={false} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {coach.invite_pending && (
            <button onClick={onResend} disabled={resending} className="btn-soft" title="Send a fresh setup link">
              <Icon name="send" className="w-3.5 h-3.5" /><span className="hidden sm:inline">{resending ? 'Sending…' : 'Resend'}</span>
            </button>
          )}
          <button
            onClick={onDelete}
            className="p-1.5 text-gray-200 hover:text-red-500 hover:bg-red-50 transition rounded-lg"
            title="Remove coach"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
          <button onClick={onToggle} className="p-1.5 text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition rounded-lg">
            <svg className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile stats */}
      <div className={`sm:hidden px-6 pb-3 flex gap-4 text-sm -mt-2 ${expanded ? 'hidden' : ''}`}>
        <Stat label="Enrolled" value={coach.referral_count} />
        <Stat label="Outreach" value={coach.outreach_count} />
      </div>

      {/* Expanded outreach log */}
      {expanded && (
        <div className="px-6 pb-6 bg-paper/70 border-t border-gray-100">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide pt-4 mb-3">Outreach Log</h3>
          {coach.outreach_log.length === 0 ? (
            <p className="text-sm text-gray-400 py-2">No outreach entries yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-md border border-gray-200 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Contact</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Method</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide hidden md:table-cell">Notes</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {coach.outreach_log.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800">{entry.contact_name}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{entry.contact_method}</td>
                      <td className="px-4 py-3"><StatusBadge status={entry.status} /></td>
                      <td className="px-4 py-3 text-gray-400 hidden md:table-cell max-w-xs truncate text-xs">
                        {entry.notes || <span className="text-gray-300">n/a</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                        {new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, mono = true, color = '' }) {
  return (
    <div className="text-center">
      <div className={`text-gray-900 ${mono ? 'tabular-nums' : ''} ${color}`}>{value}</div>
      <div className="text-xs text-gray-400 mt-0.5">{label}</div>
    </div>
  );
}
