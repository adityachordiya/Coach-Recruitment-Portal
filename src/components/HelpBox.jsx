import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Icon from './Icon';
import { api } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { isDemo } from '../lib/demo';

const TOPICS = ['A family I\'m recruiting', 'Camp details', 'My code or commission', 'The portal', 'Something else'];

// Answers already stated elsewhere in the portal, so a coach can often skip
// the email. Keep these to what the portal itself says.
const QUICK = [
  { q: 'What does my code do?', a: 'Families save $50 at checkout, and you get the credit for the enrollment.' },
  { q: 'When do I get paid?', a: '"Owed" on your commission card means a family enrolled with your code and your payment hasn\'t gone out yet. Ascend pays by Zelle.' },
  { q: 'A family is interested. Now what?', a: 'Send them the hand-off message in your Share kit. It has the link to book a call with the Ascend team. Then mark them "Connected with Ascend Admin".' },
  { q: 'What do I say to families?', a: 'The Playbook tab has every camp, objection answers, and talking points for students and parents.' },
];

// "Ask for help": a question box that emails the Ascend team, with the
// coach's address as reply-to so the answer lands in their inbox.
export default function HelpBox({ open, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [openQ, setOpenQ] = useState(null);
  const textRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (message.trim().length < 3) { setError('Type your question first.'); textRef.current?.focus(); return; }
    setSending(true);
    try {
      await api.post('/api/coach/me', { action: 'help', topic, message, urgent, page: location.pathname });
      setSent(true);
      setMessage('');
      setUrgent(false);
    } catch (err) {
      setError(err.message || 'Couldn\'t send just now. Try again in a minute.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50 backdrop-blur-sm sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-label="Ask for help" className="bg-white w-full sm:max-w-lg rounded-t-lg sm:rounded-lg shadow-lift max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-crimson-50 text-crimson flex items-center justify-center shrink-0">
              <Icon name="help" className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Ask for help</h2>
              <p className="text-xs text-ink-muted mt-0.5">Any question at all. It goes straight to Aditya, and he replies to your email.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:bg-gray-100" aria-label="Close">
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          <div className="px-6 py-10 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto animate-pop">
              <Icon name="check" className="w-7 h-7" strokeWidth={3} />
            </div>
            <p className="font-display text-2xl font-semibold text-ink mt-4">Sent</p>
            <p className="text-sm text-ink-muted mt-1 max-w-xs mx-auto">
              {isDemo()
                ? 'In the demo nothing is sent. For a real coach, this goes straight to Aditya and his reply comes to their email.'
                : <>Aditya has your question. His reply will come to {user?.email || 'your email'}.</>}
            </p>
            <div className="flex gap-2 justify-center mt-6">
              <button onClick={() => setSent(false)} className="btn-outline px-4 py-2 text-sm">Ask something else</button>
              <button onClick={onClose} className="btn-primary px-4 py-2 text-sm">Done</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="px-5 sm:px-6 py-5">
            <p className="label">What's it about?</p>
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => (
                <button key={t} type="button" onClick={() => setTopic(t)} aria-pressed={topic === t}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${topic === t ? 'bg-ink text-white' : 'bg-white border border-gray-200 text-ink-soft hover:border-gray-300'}`}>
                  {t}
                </button>
              ))}
            </div>

            <label htmlFor="help-message" className="label mt-4">Your question</label>
            <textarea id="help-message" ref={textRef} autoFocus rows={5} maxLength={4000}
              value={message} onChange={(e) => setMessage(e.target.value)}
              className="input resize-y min-h-[120px]"
              placeholder="e.g. A parent asked whether there's financial aid for the California camp. What should I tell her?" />
            <div className="flex items-center justify-between mt-2">
              <label className="inline-flex items-center gap-2 text-sm text-ink-soft cursor-pointer select-none">
                <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="rounded border-gray-300 text-crimson focus:ring-crimson" />
                A family is waiting on this
              </label>
              <span className="text-[11px] text-ink-muted num">{message.length}/4000</span>
            </div>

            {error && <div className="mt-3 bg-crimson-50 border border-crimson-100 text-crimson-dark text-sm px-4 py-3 rounded-lg">{error}</div>}

            <button type="submit" disabled={sending} className="btn-primary w-full mt-4 py-2.5 text-sm">
              <Icon name="send" className="w-4 h-4" />{sending ? 'Sending…' : 'Send to Aditya'}
            </button>

            <div className="mt-6 pt-5 border-t border-gray-100">
              <p className="eyebrow mb-2">Quick answers</p>
              <ul className="divide-y divide-gray-100 rounded-md ring-1 ring-inset ring-black/[0.06] overflow-hidden">
                {QUICK.map((item, i) => (
                  <li key={item.q}>
                    <button type="button" onClick={() => setOpenQ(openQ === i ? null : i)} aria-expanded={openQ === i}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm font-medium text-ink hover:bg-paper/70">
                      {item.q}
                      <Icon name="chevron" className={`w-4 h-4 text-ink-muted shrink-0 transition-transform ${openQ === i ? 'rotate-180' : ''}`} />
                    </button>
                    {openQ === i && <p className="px-3.5 pb-3 text-sm text-ink-soft leading-relaxed">{item.a}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
