import React, { useState } from 'react';
import Icon from './Icon';
import { XP_RULES, LEVELS, dayKey, mondayOf } from '../lib/game';

// The season pass: level, XP to the next one, and this week's missions.
export function SeasonPass({ xp, level, missions, perfect, loading }) {
  const [showRules, setShowRules] = useState(false);
  const doneCount = missions.filter((m) => m.done).length;
  const allDone = missions.length > 0 && doneCount === missions.length;
  const daysLeft = 7 - ((new Date().getDay() + 6) % 7);

  return (
    <section className="card overflow-hidden mb-5" aria-label="Season pass">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Level */}
        <div className="relative p-5 sm:p-6 bg-gradient-to-br from-gold-50 via-white to-white border-b lg:border-b-0 lg:border-r border-gray-100 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">Your level</p>
            <button type="button" onClick={() => setShowRules((v) => !v)}
              className="text-xs font-semibold text-crimson hover:underline" aria-expanded={showRules}>
              {showRules ? 'Hide' : 'How to earn XP'}
            </button>
          </div>
          <div className="flex items-center gap-4 mt-3">
            <div className="relative w-16 h-16 shrink-0">
              <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#F4EAD2" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#BD1F2E" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={`${(loading ? 0 : level.progress) * 97.4} 97.4`} style={{ transition: 'stroke-dasharray 0.8s ease' }} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-2xl">{level.emoji}</span>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Level {level.number}</p>
              <p className="font-display text-2xl font-semibold text-ink leading-tight truncate">{level.title}</p>
              <p className="num text-sm text-ink-soft mt-0.5">{loading ? '…' : `${xp.toLocaleString()} XP`}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-crimson to-gold-light transition-all duration-700"
                style={{ width: `${Math.round((loading ? 0 : level.progress) * 100)}%` }} />
            </div>
            <p className="text-xs text-ink-muted mt-1.5">
              {level.next
                ? <><strong className="text-ink">{level.toNext} XP</strong> to {level.next.emoji} {level.next.title}</>
                : 'Top level. You are the Hall of Fame.'}
            </p>
          </div>
          {showRules && (
            <div className="mt-4 rounded-xl bg-white ring-1 ring-black/[0.06] p-3">
              <ul className="space-y-1.5">
                {XP_RULES.map((r) => (
                  <li key={r.key} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink-soft">{r.label}</span>
                    <span className="num font-semibold text-crimson shrink-0">+{r.xp}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-ink-muted mt-2.5 pt-2.5 border-t border-gray-100">
                Levels: {LEVELS.map((l) => l.emoji).join(' ')}
              </p>
            </div>
          )}
        </div>

        {/* Missions */}
        <div className="p-5 sm:p-6 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">This week's missions</p>
              <p className="text-xs text-ink-muted mt-0.5">
                {allDone ? 'Perfect week. Every mission done.' : `${doneCount} of ${missions.length} done · resets in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark bg-gold-50 ring-1 ring-inset ring-gold-100 px-2 py-1 rounded-lg"
              title="Weeks where you finished every mission">
              <span aria-hidden="true">⭐</span>{perfect} perfect week{perfect === 1 ? '' : 's'}
            </span>
          </div>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {missions.map((m) => (
              <li key={m.id} className={`rounded-xl p-3.5 ring-1 ring-inset transition-colors ${m.done ? 'bg-emerald-50/70 ring-emerald-200' : 'bg-paper/70 ring-black/[0.06]'}`}>
                <div className="flex items-center justify-between">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${m.done ? 'bg-emerald-500 text-white' : 'bg-white text-crimson ring-1 ring-inset ring-crimson-100'}`}>
                    <Icon name={m.done ? 'check' : m.icon} className="w-4 h-4" strokeWidth={m.done ? 3 : 2} />
                  </span>
                  <span className="num text-xs font-semibold text-ink-muted">{m.count}/{m.goal}</span>
                </div>
                <p className={`text-sm font-semibold mt-2.5 leading-snug ${m.done ? 'text-emerald-800' : 'text-ink'}`}>{m.title}</p>
                <div className="mt-2 h-1.5 bg-white rounded-full overflow-hidden ring-1 ring-inset ring-black/[0.04]">
                  <div className={`h-full rounded-full transition-all duration-700 ${m.done ? 'bg-emerald-500' : 'bg-crimson'}`}
                    style={{ width: `${Math.round((m.count / m.goal) * 100)}%` }} />
                </div>
                {!m.done && <p className="text-[11px] text-ink-muted mt-2 leading-snug">{m.hint}</p>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Twelve weeks of activity, a column per week, Monday at the top.
export function ActivityHeatmap({ byDay, weeks = 12 }) {
  const start = mondayOf();
  start.setDate(start.getDate() - 7 * (weeks - 1));
  const today = dayKey(new Date());
  const cols = [];
  let total = 0, activeDays = 0;
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(start);
      day.setDate(start.getDate() + w * 7 + d);
      const k = dayKey(day);
      const n = byDay[k] || 0;
      const future = k > today;
      if (!future) { total += n; if (n) activeDays++; }
      col.push({ k, n, future, today: k === today });
    }
    cols.push(col);
  }
  const shade = (n) => n === 0 ? 'bg-gray-100' : n === 1 ? 'bg-crimson-200' : n <= 3 ? 'bg-crimson-light' : 'bg-crimson-dark';

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Your activity</p>
        <span className="text-[11px] text-ink-muted">last {weeks} weeks</span>
      </div>
      <div className="mt-3 flex gap-[3px]" role="img" aria-label={`${total} actions on ${activeDays} days in the last ${weeks} weeks`}>
        {cols.map((col, i) => (
          <div key={i} className="flex flex-col gap-[3px] flex-1">
            {col.map((c) => (
              <span key={c.k} title={c.future ? '' : `${c.n} on ${new Date(`${c.k}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                className={`block aspect-square rounded-[3px] ${c.future ? 'bg-transparent' : shade(c.n)} ${c.today ? 'ring-1 ring-ink' : ''}`} />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
        <span><strong className="text-ink">{total}</strong> actions on <strong className="text-ink">{activeDays}</strong> day{activeDays === 1 ? '' : 's'}</span>
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          less
          <span className="w-2.5 h-2.5 rounded-[2px] bg-gray-100" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-crimson-200" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-crimson-light" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-crimson-dark" />
          more
        </span>
      </div>
    </section>
  );
}

// The full-screen moment when a coach reaches a new level.
export function LevelUpModal({ level, onClose }) {
  if (!level) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-label="Level up" className="animate-pop bg-white rounded-2xl shadow-lift max-w-sm w-full overflow-hidden text-center">
        <div className="bg-ink text-white px-6 pt-8 pb-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(90% 120% at 50% 0%, rgba(212,166,63,0.45) 0%, rgba(189,31,46,0.25) 45%, rgba(189,31,46,0) 75%)' }} />
          <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">Level up</p>
          <div className="relative text-6xl mt-3 animate-float" aria-hidden="true">{level.emoji}</div>
          <p className="relative font-display text-3xl font-semibold mt-3">{level.title}</p>
          <p className="relative text-white/60 text-sm mt-1">Level {level.number}</p>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-ink-soft">
            {level.next
              ? <>Next stop: <strong className="text-ink">{level.next.emoji} {level.next.title}</strong>, {level.toNext} XP away.</>
              : 'That is the top of the chamber. Thank you for everything you bring to Ascend.'}
          </p>
          <button onClick={onClose} className="btn-primary w-full mt-4 py-2.5 text-sm">Keep going</button>
        </div>
      </div>
    </div>
  );
}

// "+15 XP" floating up from the bottom of the screen after an action.
export function XpPop({ pop }) {
  if (!pop) return null;
  return (
    <div key={pop.key} role="status" aria-live="polite"
      className="animate-xp fixed left-1/2 bottom-24 sm:bottom-10 z-50 pointer-events-none">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold text-white font-bold text-sm px-4 py-2 shadow-lift">
        <span aria-hidden="true">✨</span>+{pop.amount} XP{pop.label ? <span className="font-medium text-white/85">· {pop.label}</span> : null}
      </span>
    </div>
  );
}
