import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { api } from '../lib/api';
import { PROGRAMS, STORE_URL, CALENDLY_URL } from '../config/season';

// A coach's public recruit page, /r/:code. Families see the camps, the code
// to use at checkout, and a form that asks Ascend to reach out. Requests land
// in the coach's outreach log (api/public/[code].js).
const GRADES = ['6th', '7th', '8th', '9th', '10th', '11th', '12th', 'Other'];
const EMPTY = {
  student_name: '', grade: '', school: '', interest: '',
  parent_name: '', parent_email: '', parent_phone: '', message: '', website: '',
};

export default function RecruitPage() {
  const { code } = useParams();
  const [coach, setCoach] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | missing
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    api.get(`/api/public/${encodeURIComponent(code)}`)
      .then((c) => { if (live) { setCoach(c); setState('ready'); } })
      .catch(() => { if (live) setState('missing'); });
    return () => { live = false; };
  }, [code]);

  useEffect(() => {
    if (coach) document.title = `Train with Ascend · ${coach.first_name}'s invite`;
  }, [coach]);

  function set(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const { message } = await api.post(`/api/public/${encodeURIComponent(code)}`, form);
      setDone(message);
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(coach.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the code is on screen anyway */ }
  }

  if (state === 'loading') {
    return <div className="min-h-screen flex items-center justify-center text-ink-muted text-sm">Loading…</div>;
  }

  if (state === 'missing') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <img src="/mascot.png" alt="" className="w-12 h-12 object-contain mb-4" />
        <h1 className="font-display text-2xl font-semibold">This link isn't active</h1>
        <p className="text-ink-muted mt-2 max-w-sm">
          You can still learn about Ascend's summer camps on our website.
        </p>
        <a className="btn-primary px-5 py-2.5 mt-6" href="https://www.ascendspeech.org">Visit ascendspeech.org</a>
      </div>
    );
  }

  const coachName = `${coach.first_name}${coach.last_initial ? ` ${coach.last_initial}.` : ''}`;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <header
        className="text-white"
        style={{ background: `radial-gradient(120% 90% at 100% 0%, rgba(189,31,46,0.55) 0%, rgba(189,31,46,0) 60%), linear-gradient(180deg, rgba(21,23,27,0.82) 0%, rgba(21,23,27,0.94) 100%), url('/photo-students-smiling.jpg') center 40%/cover no-repeat` }}
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
          <div className="flex items-center gap-3">
            <img src="/mascot.png" alt="" className="w-9 h-9 object-contain" />
            <p className="font-display font-semibold text-lg">Ascend Speech & Debate</p>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight tracking-tight mt-8 max-w-3xl text-balance">
            {coach.first_name} invited you to train with Ascend this summer
          </h1>
          <p className="text-white/75 mt-4 text-base sm:text-lg max-w-2xl leading-relaxed">
            The premier Congressional Debate camp in the country, with residential programs in California and Florida and a live online camp.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a className="btn-primary px-5 py-3" href="#reach-out">Have Ascend reach out</a>
            <a className="inline-flex items-center gap-1.5 px-5 py-3 rounded-lg border border-white/30 text-white font-semibold hover:bg-white/10" href={CALENDLY_URL} target="_blank" rel="noreferrer">
              <Icon name="calendar" /> Book a free info call
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-10">
        {/* Code */}
        <section className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div className="min-w-0">
            <p className="eyebrow">Your code from {coachName}</p>
            <p className="text-ink-muted text-sm mt-1">Enter it at checkout when you register so {coach.first_name} gets the credit.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xl font-bold tracking-wider px-4 py-2 rounded-lg bg-crimson-50 text-crimson-dark ring-1 ring-crimson-200 break-all">{coach.code}</span>
            <button type="button" className="btn-outline px-3 py-2 text-sm" onClick={copyCode}>
              <Icon name={copied ? 'check' : 'copy'} /> {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </section>

        {/* Programs */}
        <section>
          <h2 className="font-display text-2xl font-semibold">Summer 2027 programs</h2>
          <div className="grid gap-4 mt-4 sm:grid-cols-2">
            {PROGRAMS.map((p) => (
              <a key={p.name} href={p.url} target="_blank" rel="noreferrer" className="card p-5 block hover:border-crimson-200 min-w-0">
                <p className="font-semibold text-ink">{p.name}</p>
                <p className="text-xs text-ink-muted mt-1">{p.where} · {p.when}</p>
                <p className="text-sm text-ink-soft mt-3 leading-relaxed">{p.blurb}</p>
                <p className="text-sm text-crimson font-semibold mt-3">Learn more →</p>
              </a>
            ))}
          </div>
          <div className="mt-5">
            <a className="btn-primary px-5 py-2.5" href={STORE_URL} target="_blank" rel="noreferrer">Register now</a>
          </div>
        </section>

        {/* Reach-out form */}
        <section id="reach-out" className="card p-5 sm:p-8 scroll-mt-6">
          <h2 className="font-display text-2xl font-semibold">Have Ascend reach out</h2>
          <p className="text-ink-muted text-sm mt-1">Questions about fit, dates or cost? Leave your details and our team will get in touch.</p>

          {done ? (
            <div className="mt-6 rounded-lg bg-crimson-50 ring-1 ring-crimson-200 p-4 text-sm text-ink flex gap-2">
              <Icon name="check" className="w-5 h-5 text-crimson shrink-0" />
              <span>{done}</span>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2 sr-only" aria-hidden="true">
                <label>Website <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
              </div>
              <div>
                <label className="label" htmlFor="rp-student">Student name</label>
                <input id="rp-student" className="input" required maxLength={120} value={form.student_name} onChange={set('student_name')} />
              </div>
              <div>
                <label className="label" htmlFor="rp-grade">Grade (this school year)</label>
                <select id="rp-grade" className="input" value={form.grade} onChange={set('grade')}>
                  <option value="">Choose</option>
                  {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="rp-school">School</label>
                <input id="rp-school" className="input" maxLength={160} value={form.school} onChange={set('school')} />
              </div>
              <div>
                <label className="label" htmlFor="rp-interest">Interested in</label>
                <select id="rp-interest" className="input" value={form.interest} onChange={set('interest')}>
                  <option value="">Choose</option>
                  {PROGRAMS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                  <option value="Not sure yet">Not sure yet</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="rp-parent">Parent or guardian name</label>
                <input id="rp-parent" className="input" required maxLength={120} value={form.parent_name} onChange={set('parent_name')} />
              </div>
              <div>
                <label className="label" htmlFor="rp-email">Email</label>
                <input id="rp-email" type="email" className="input" required maxLength={200} value={form.parent_email} onChange={set('parent_email')} />
              </div>
              <div>
                <label className="label" htmlFor="rp-phone">Phone (optional)</label>
                <input id="rp-phone" type="tel" className="input" maxLength={40} value={form.parent_phone} onChange={set('parent_phone')} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="rp-message">Anything we should know? (optional)</label>
                <textarea id="rp-message" className="input" rows={3} maxLength={1000} value={form.message} onChange={set('message')} />
              </div>
              {error && <p className="sm:col-span-2 text-sm text-crimson">{error}</p>}
              <div className="sm:col-span-2">
                <button type="submit" className="btn-primary px-5 py-2.5" disabled={sending}>
                  <Icon name="send" /> {sending ? 'Sending…' : 'Send'}
                </button>
              </div>
            </form>
          )}
        </section>
      </main>

      <footer className="max-w-5xl mx-auto px-5 sm:px-8 pb-10 text-xs text-ink-muted">
        © 2026 Ascend Speech & Debate ·{' '}
        <a className="underline" href="https://www.ascendspeech.org">ascendspeech.org</a>
      </footer>
    </div>
  );
}
