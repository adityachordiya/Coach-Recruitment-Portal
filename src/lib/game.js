// The portal's game layer: XP, levels, weekly missions and the activity
// heatmap. Everything here is a pure function of the coach's own outreach
// rows (and enrollments with their code), so nothing new is stored on the
// server and the numbers can't drift from the pipeline.
//
// XP is defined on counts, not rows, so the team board can score every coach
// from the counts /api/coach/leaderboard returns (see that file's SQL: keep the
// two definitions in step).

export const XP_RULES = [
  { key: 'prospects',   xp: 10,  label: 'Log a new prospect' },
  { key: 'followups',   xp: 5,   label: 'Log a follow-up' },
  { key: 'interested',  xp: 15,  label: 'A prospect says they\'re interested' },
  { key: 'connected',   xp: 25,  label: 'Hand a family off to Ascend' },
  { key: 'enrollments', xp: 100, label: 'A family enrolls with your code' },
];

const INTERESTED_OR_BEYOND = ['Interested', 'Connected with Ascend Admin', 'Enrolled'];
const CONNECTED_OR_BEYOND  = ['Connected with Ascend Admin', 'Enrolled'];

const pid = (row) => row.prospect_id || row.id;

/** Counts behind XP, from the coach's own outreach rows. */
export function countsFromRows(rows, enrollments = 0) {
  const prospects = new Set(), interested = new Set(), connected = new Set();
  for (const r of rows) {
    prospects.add(pid(r));
    if (INTERESTED_OR_BEYOND.includes(r.status)) interested.add(pid(r));
    if (CONNECTED_OR_BEYOND.includes(r.status))  connected.add(pid(r));
  }
  return {
    prospects:   prospects.size,
    followups:   Math.max(0, rows.length - prospects.size),
    interested:  interested.size,
    connected:   connected.size,
    enrollments: enrollments || 0,
  };
}

/** Counts for a teammate, from one /api/coach/leaderboard row. */
export function countsFromBoard(c) {
  const logs = Number(c.outreach_count) || 0;
  const prospects = Number(c.prospect_count) || 0;
  return {
    prospects,
    followups:   Math.max(0, logs - prospects),
    interested:  Number(c.interested_count) || 0,
    connected:   Number(c.connected_count) || 0,
    enrollments: Number(c.referral_count) || 0,
  };
}

export function xpFromCounts(c) {
  return XP_RULES.reduce((sum, r) => sum + (c[r.key] || 0) * r.xp, 0);
}

// Levels, named for the chamber the coaches teach. Each step is a little
// longer than the last, so the first two come fast.
export const LEVELS = [
  { min: 0,    title: 'Freshman Rep',        emoji: '🎒' },
  { min: 40,   title: 'Representative',      emoji: '🗳️' },
  { min: 100,  title: 'Committee Member',    emoji: '📜' },
  { min: 200,  title: 'Committee Chair',     emoji: '🪑' },
  { min: 350,  title: 'Majority Whip',       emoji: '📣' },
  { min: 550,  title: 'Majority Leader',     emoji: '🧭' },
  { min: 800,  title: 'Presiding Officer',   emoji: '🔨' },
  { min: 1100, title: 'Speaker of the House', emoji: '🏛️' },
  { min: 1500, title: 'Hall of Fame',        emoji: '👑' },
];

export function levelFor(xp) {
  let i = 0;
  while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1].min) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1] || null;
  const progress = next ? (xp - cur.min) / (next.min - cur.min) : 1;
  return { number: i + 1, ...cur, next, toNext: next ? next.min - xp : 0, progress: Math.max(0, Math.min(1, progress)) };
}

// ── Dates (local time, so an evening log counts for the day it happened) ──

export function dayKey(d) {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

export function mondayOf(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

function weekIndex(monday) {
  // Weeks since a fixed Monday, for a rotation that is the same for everyone.
  return Math.round((monday - new Date(2026, 0, 5)) / (7 * 86400000));
}

// ── Weekly missions ──
// Three a week, reset Monday: one for new prospects, one for follow-ups, one
// stretch. Which follow-up and stretch mission comes up rotates by week.

const MISSIONS = {
  new3:      { title: 'Log 3 new prospects',          goal: 3, icon: 'plus',     hint: 'Former teammates, younger siblings, your old club.' },
  follow3:   { title: 'Follow up with 3 prospects',   goal: 3, icon: 'reply',    hint: 'Your Today list shows who is due.' },
  calls2:    { title: 'Call or text 2 prospects',     goal: 2, icon: 'phone',    hint: 'A text to a parent beats a DM most weeks.' },
  interest1: { title: 'Get someone to Interested',    goal: 1, icon: 'flame',    hint: 'Ask what they want out of camp, then answer that.' },
  handoff1:  { title: 'Hand off a family to Ascend',  goal: 1, icon: 'calendar', hint: 'Send the hand-off message from your Share kit.' },
  channels2: { title: 'Use 2 different channels',     goal: 2, icon: 'send',     hint: 'Try a parent email if DMs go quiet.' },
  share1:    { title: 'Share your recruit page',      goal: 1, icon: 'link',     hint: 'Copy it from your code card or the Share kit.' },
};
const FOLLOW_ROTATION  = ['follow3', 'calls2'];
const STRETCH_ROTATION = ['interest1', 'share1', 'handoff1', 'channels2'];

export function missionIdsFor(monday) {
  const w = Math.abs(weekIndex(monday));
  return ['new3', FOLLOW_ROTATION[w % FOLLOW_ROTATION.length], STRETCH_ROTATION[w % STRETCH_ROTATION.length]];
}

function measure(id, rows, firstSeen, start, end, shareDates) {
  const inWeek = rows.filter((r) => { const t = new Date(r.created_at); return t >= start && t < end; });
  const distinct = (list) => new Set(list.map(pid)).size;
  switch (id) {
    case 'new3':      return [...firstSeen.values()].filter((t) => t >= start && t < end).length;
    // A follow-up is any row after the prospect's first one.
    case 'follow3':   return distinct(inWeek.filter((r) => new Date(r.created_at) > firstSeen.get(pid(r))));
    case 'calls2':    return distinct(inWeek.filter((r) => r.contact_method === 'Phone Call' || r.contact_method === 'Text'));
    case 'interest1': return distinct(inWeek.filter((r) => r.status === 'Interested'));
    case 'handoff1':  return distinct(inWeek.filter((r) => r.status === 'Connected with Ascend Admin'));
    case 'channels2': return new Set(inWeek.map((r) => r.contact_method).filter((m) => m && m !== 'Recruit page')).size;
    case 'share1':    return (shareDates || []).filter((d) => { const t = new Date(d); return t >= start && t < end; }).length;
    default:          return 0;
  }
}

function firstSeenMap(rows) {
  const m = new Map();
  for (const r of rows) {
    const t = new Date(r.created_at);
    const k = pid(r);
    if (!m.has(k) || t < m.get(k)) m.set(k, t);
  }
  return m;
}

/** This week's (or a given week's) missions with progress. */
export function missionsFor(rows, shareDates = [], monday = mondayOf()) {
  const end = new Date(monday); end.setDate(end.getDate() + 7);
  const firstSeen = firstSeenMap(rows);
  return missionIdsFor(monday).map((id) => {
    const m = MISSIONS[id];
    const count = measure(id, rows, firstSeen, monday, end, shareDates);
    return { id, ...m, count: Math.min(count, m.goal), done: count >= m.goal };
  });
}

/** Past weeks (not this one) where every mission was done. */
export function perfectWeeks(rows, shareDates = []) {
  if (!rows.length) return 0;
  const first = mondayOf(rows.reduce((a, r) => (new Date(r.created_at) < a ? new Date(r.created_at) : a), new Date()));
  const thisWeek = mondayOf();
  let n = 0;
  for (let w = new Date(first); w <= thisWeek; w.setDate(w.getDate() + 7)) {
    if (missionsFor(rows, shareDates, new Date(w)).every((m) => m.done)) n++;
  }
  return n;
}

/** Days with something logged, for the heatmap: { 'YYYY-MM-DD': count }. */
export function activityByDay(rows) {
  const out = {};
  for (const r of rows) {
    if (r.contact_method === 'Recruit page') continue; // a family's form, not the coach's own action
    const k = dayKey(r.created_at);
    out[k] = (out[k] || 0) + 1;
  }
  return out;
}

// ── Links into the tools coaches already use ──

/** A Google Calendar "add event" link for an all-day reminder. */
export function gcalLink({ title, details, date }) {
  const d = new Date(`${date}T12:00:00`);
  const next = new Date(d); next.setDate(next.getDate() + 1);
  const ymd = (x) => dayKey(x).replace(/-/g, '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: title, details: details || '', dates: `${ymd(d)}/${ymd(next)}` });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** An sms: link with the message filled in (works on iPhone and Android). */
export function smsLink(phone, body) {
  const num = String(phone || '').replace(/[^\d+]/g, '');
  return `sms:${num}?&body=${encodeURIComponent(body)}`;
}

// Shares are a client-side action (copying a link), so their dates live in
// localStorage, per code. Used by the "Share your recruit page" mission.
export function readShareDates(code) {
  try { return JSON.parse(localStorage.getItem(`share_dates_${code}`) || '[]'); } catch { return []; }
}
export function recordShare(code) {
  const list = readShareDates(code);
  list.push(new Date().toISOString());
  localStorage.setItem(`share_dates_${code}`, JSON.stringify(list.slice(-60)));
  return list.slice(-60);
}
