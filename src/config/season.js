// The season's deal for coaches, in one place. Edit this file to change what
// every coach sees on their dashboard and recruit page; nothing else needs to
// change. Numbers that are Ascend's call are marked DECIDE.

export const SEASON = {
  name: 'Summer 2027',

  // Enrollments count toward the season from this date (registrations made
  // with the coach's code on or after it). Aug 1 starts Ascend's fiscal year.
  startsOn: '2026-08-01',

  // DECIDE: enrollments each coach aims for this season. null hides the goal
  // bar and shows the season's enrollments and key dates only.
  target: null,

  // DECIDE: bonuses on top of the per-enrollment commission, by enrollments
  // this season, lowest first. Example shape:
  //   { enrollments: 3, bonus: 100, label: 'Bronze' }
  // An empty list hides the tiers.
  tiers: [],

  // Dates that matter for recruiting, soonest first. The dashboard counts
  // down to the next one. Camp dates are from ascendspeech.org (2026-12-03).
  keyDates: [
    // DECIDE: add the early registration deadline once it's set, e.g.
    // { date: '2027-02-15', label: 'Early registration price ends' },
    { date: '2027-06-25', label: 'Ascend Florida starts (Lynn University)' },
    { date: '2027-06-26', label: 'Ascend Online starts' },
    { date: '2027-07-11', label: 'Ascend California and Interp start (University of the Pacific)' },
  ],
};

// What a family sees on a coach's recruit page. Dates and places match
// ascendspeech.org as of 2026-12-03.
export const PROGRAMS = [
  {
    name: 'Ascend California',
    where: 'Residential · Stockton, CA',
    when: 'July 11–25, 2027',
    blurb: 'Our flagship two-week residential camp, the premier Congressional Debate experience in the country.',
    url: 'https://www.ascendspeech.org/ascend-california-overview',
  },
  {
    name: 'Ascend California Interp',
    where: 'Residential · Stockton, CA',
    when: 'July 11–25, 2027',
    blurb: 'Two weeks of Humorous, Dramatic, Duo and Program Oral Interpretation.',
    url: 'https://www.ascendspeech.org/ascend-california-interp',
  },
  {
    name: 'Ascend Florida',
    where: 'Residential · Lynn University, FL',
    when: 'June 25 – July 9, 2027',
    blurb: 'The same curriculum and coaching on the East Coast.',
    url: 'https://www.ascendspeech.org/ascend-florida-overview',
  },
  {
    name: 'Ascend Online',
    where: 'Online · Anywhere',
    when: 'June 26 – July 10, 2027',
    blurb: 'Train with national-champion coaches from anywhere.',
    url: 'https://www.ascendspeech.org/ascend-online-overview',
  },
];

export const STORE_URL = 'https://www.ascendspeech.org/ascend-store';
export const CALENDLY_URL = 'https://calendly.com/ascend-info/info-call';

// Enrollments with a created_at on or after the season start.
export function seasonEnrollments(referrals) {
  const start = new Date(`${SEASON.startsOn}T00:00:00`);
  return (referrals || []).filter((r) => {
    const d = new Date(r.created_at || r.payment_date || 0);
    return d >= start;
  }).length;
}

// The next key date that hasn't passed, with days to go.
export function nextKeyDate(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (const k of SEASON.keyDates) {
    const d = new Date(`${k.date}T00:00:00`);
    if (d >= today) return { ...k, days: Math.round((d - today) / 86400000) };
  }
  return null;
}

// Where a coach stands against the tiers: the tier reached and the next one.
export function tierStatus(count) {
  const tiers = [...SEASON.tiers].sort((a, b) => a.enrollments - b.enrollments);
  const reached = tiers.filter((t) => count >= t.enrollments).pop() || null;
  const next = tiers.find((t) => count < t.enrollments) || null;
  return { tiers, reached, next };
}

export function recruitPageUrl(code) {
  if (!code) return '';
  return `${window.location.origin}/r/${encodeURIComponent(code)}`;
}
