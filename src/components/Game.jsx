import React from 'react';
import Icon from './Icon';
import { dayKey, mondayOf } from '../lib/game';

// This week's missions.
export function SeasonPass({ missions, perfect }) {
  const doneCount = missions.filter((m) => m.done).length;
  const allDone = missions.length > 0 && doneCount === missions.length;
  const daysLeft = 7 - ((new Date().getDay() + 6) % 7);

  return (
    <section className="card overflow-hidden mb-5" aria-label="This week's missions">
      <div>
        {/* Missions */}
        <div className="p-5 sm:p-6 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">This week's missions</p>
              <p className="text-xs text-ink-muted mt-0.5">
                {allDone ? 'Perfect week. Every mission done.' : `${doneCount} of ${missions.length} done · resets in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft bg-paper ring-1 ring-inset ring-black/[0.06] px-2 py-1 rounded-md"
              title="Weeks where you finished every mission">
              {perfect} perfect week{perfect === 1 ? '' : 's'}
            </span>
          </div>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {missions.map((m) => (
              <li key={m.id} className={`rounded-md p-3.5 ring-1 ring-inset transition-colors ${m.done ? 'bg-emerald-50/70 ring-emerald-200' : 'bg-paper/70 ring-black/[0.06]'}`}>
                <div className="flex items-center justify-between">
                  <span className={`w-8 h-8 rounded-md flex items-center justify-center ${m.done ? 'bg-emerald-500 text-white' : 'bg-white text-crimson ring-1 ring-inset ring-crimson-100'}`}>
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
