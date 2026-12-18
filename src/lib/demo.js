// /demo: the coach dashboard with made-up data and no server. For showing a
// new hire what they get before their invite goes out, and for checking a
// design change without an account. Nothing here touches the database: every
// request is answered from memory, and writes last until the tab closes.
//
// Every name below is invented.

export function isDemo() {
  return typeof window !== 'undefined' && window.__PORTAL_DEMO__ === true;
}

// Set before the app renders (src/main.jsx), so the auth check sees it.
export function enterDemoIfAsked() {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/demo')) {
    window.__PORTAL_DEMO__ = true;
  }
}

const ago = (days, hour = 16) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, (days * 7) % 60, 0, 0);
  return d.toISOString();
};
let seq = 0;
const uid = () => `demo-${++seq}-${Math.random().toString(36).slice(2, 8)}`;

const ME = {
  account_id: 'demo-account', role: 'coach', referrer_id: 'demo-referrer',
  first_name: 'Jordan', last_name: 'Rivera', email: 'jordan@example.com', referral_code: 'JORDAN',
};

// [name, school, grade, [[daysAgo, method, status, notes], ...], contact]
const PEOPLE = [
  ['Maya Okafor',    'Lincoln HS',        '10th', [[40, 'Instagram DM', 'Reached Out', 'Met at the fall invitational'], [36, 'Text', 'Interested', 'Wants the California session'], [33, 'Email', 'Connected with Ascend Admin', 'Booked a call with Ascend'], [29, 'Text', 'Enrolled', 'Registered with my code!']], { parent_name: 'Ada Okafor', parent_email: 'ada@example.com' }],
  ['Theo Lindqvist', 'Westview HS',       '9th',  [[34, 'In Person', 'Reached Out', 'Novice on my old team'], [27, 'Phone Call', 'Interested', 'Parent asked about travel'], [20, 'Email', 'Enrolled', 'Registered for Florida']], { student_phone: '(555) 201-3344' }],
  ['Priya Raman',    'Mission San Jose',  '11th', [[12, 'Instagram DM', 'Reached Out', ''], [6, 'Text', 'Interested', 'Asked about Interp']], { student_phone: '(555) 410-2290', parent_email: 'raman.family@example.com' }],
  ['Sam Whitaker',   'Lincoln HS',        '10th', [[9, 'Instagram DM', 'Reached Out', 'Teammate of Maya']], {}],
  ['Lucia Fernández','Bellarmine',        '12th', [[15, 'Email', 'Reached Out', ''], [8, 'Email', 'No Response', '']], { parent_email: 'lfernandez@example.com' }],
  ['Kai Nakamura',   'Monta Vista',       '8th',  [[5, 'Text', 'Reached Out', 'Younger brother of a former student'], [4, 'Text', 'Interested', 'Middle school, asked about Florida']], { parent_name: 'Ken Nakamura', parent_phone: '(555) 778-1020' }],
  ['Ava Brooks',     'Harker',            '10th', [[3, 'Instagram DM', 'Reached Out', '']], {}],
  ['Noah Adeyemi',   'James Logan',       '9th',  [[2, 'In Person', 'Reached Out', 'Club fair'], [1, 'Phone Call', 'Connected with Ascend Admin', 'Talking with Ascend this week']], { student_phone: '(555) 650-4411' }],
  ['Grace Liu',      'Saratoga HS',       '11th', [[22, 'Instagram DM', 'Reached Out', ''], [14, 'Text', 'Not Interested', 'Doing a research program']], {}],
  ['Eli Moreno',     'Westview HS',       '10th', [[1, 'Email', 'Reached Out', 'Saw my recruit page post']], { student_email: 'eli.m@example.com' }],
];

// A few weeks of steady activity before that, so the heatmap and the
// perfect-week count have something to show.
const HISTORY = [[70, 'Text'], [66, 'Instagram DM'], [62, 'Email'], [58, 'Text'], [57, 'Phone Call'], [52, 'Instagram DM'], [49, 'Text'], [45, 'In Person'], [44, 'Text']];

function seed() {
  const rows = [];
  for (const [name, school, grade, steps, contact] of PEOPLE) {
    const prospect_id = uid();
    steps.forEach(([d, method, status, notes]) => rows.push({
      id: uid(), prospect_id, contact_name: name, contact_method: method, status, notes: notes || null,
      grade, school, follow_up_date: null, created_at: ago(d),
      student_email: null, student_phone: null, parent_name: null, parent_email: null, parent_phone: null,
      ...contact,
    }));
  }
  HISTORY.forEach(([d, method], i) => {
    const prospect_id = uid();
    rows.push({ id: uid(), prospect_id, contact_name: ['Ben Ortiz', 'Ruby Chen', 'Leo Park', 'Isla Grant', 'Omar Haddad', 'Zoe Kim', 'Finn Walsh', 'Nora Patel', 'Hugo Silva'][i],
      contact_method: method, status: 'No Response', notes: null, grade: '10th', school: 'Lincoln HS', follow_up_date: null,
      created_at: ago(d), student_email: null, student_phone: null, parent_name: null, parent_email: null, parent_phone: null });
  });
  return rows.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}

const state = { outreach: null };
function outreach() { if (!state.outreach) state.outreach = seed(); return state.outreach; }

const BOARD = [
  ['Alex', 'Morgan', 'ALEXM',  52, 30, 6, 3, 9, 2],
  ['Riya', 'Shah',   'RIYAS',  40, 26, 7, 4, 3, 3],
  ['Chris', 'Doyle', 'CHRISD', 21, 15, 2, 1, 6, 0],
  ['Mina', 'Cho',    'MINAC',  12, 9, 1, 0, 1, 0],
  ['Dev', 'Kapoor',  'DEVK',   4, 4, 0, 0, 0, 0],
];

function leaderboard() {
  const rows = outreach();
  const prospects = new Set(rows.map((r) => r.prospect_id));
  const reached = (list) => new Set(rows.filter((r) => list.includes(r.status)).map((r) => r.prospect_id)).size;
  const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const me = {
    first_name: ME.first_name, last_name: ME.last_name, referral_code: ME.referral_code, referral_count: 2,
    outreach_count: rows.length, prospect_count: prospects.size,
    interested_count: reached(['Interested', 'Connected with Ascend Admin', 'Enrolled']),
    connected_count: reached(['Connected with Ascend Admin', 'Enrolled']),
    week_count: rows.filter((r) => r.contact_method !== 'Recruit page' && new Date(r.created_at) >= monday).length,
  };
  const others = BOARD.map(([first_name, last_name, referral_code, outreach_count, prospect_count, interested_count, connected_count, week_count, referral_count]) =>
    ({ first_name, last_name, referral_code, outreach_count, prospect_count, interested_count, connected_count, week_count, referral_count }));
  return [me, ...others];
}

const json = (x) => JSON.parse(JSON.stringify(x));

export async function demoRequest(path, { method = 'GET', body } = {}) {
  await new Promise((r) => setTimeout(r, 120));
  const url = path.split('?')[0];
  if (url === '/api/coach/me' && method === 'GET') return json(ME);
  if (url === '/api/coach/me' && method === 'POST') return { sent: true, demo: true };
  if (url === '/api/coach/referrals') return {
    total: 2, earned_dollars: 200, balance_dollars: 100,
    referrals: [
      { id: 'r1', student_name: 'Maya Okafor', product: 'Ascend California', payment_date: ago(29), created_at: ago(29) },
      { id: 'r2', student_name: 'Theo Lindqvist', product: 'Ascend Florida', payment_date: ago(20), created_at: ago(20) },
    ],
  };
  if (url === '/api/coach/leaderboard') return json(leaderboard());
  if (url === '/api/coach/outreach' && method === 'GET') return json(outreach());
  if (url === '/api/coach/outreach' && method === 'POST') {
    const row = {
      id: uid(), prospect_id: body.prospect_id || uid(), follow_up_date: null, created_at: new Date().toISOString(),
      student_email: null, student_phone: null, parent_name: null, parent_email: null, parent_phone: null,
      ...body, status: body.status || 'Reached Out', notes: body.notes || null,
    };
    outreach().push(row);
    return json(row);
  }
  const m = url.match(/^\/api\/coach\/outreach\/(.+)$/);
  if (m && method === 'PATCH') {
    const row = outreach().find((r) => r.id === m[1]);
    if (!row) throw new Error('Not found');
    Object.assign(row, body);
    return json(row);
  }
  if (m && method === 'DELETE') {
    state.outreach = outreach().filter((r) => r.prospect_id !== m[1]);
    return { deleted: true };
  }
  throw new Error('Not available in the demo');
}
