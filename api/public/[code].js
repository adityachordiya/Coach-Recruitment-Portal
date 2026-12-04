// The coach's public recruit page: /r/:code on the site calls this.
//   GET  /api/public/:code  → the coach's first name, last initial and code.
//   POST /api/public/:code  → a family asks Ascend to reach out. The request
//        lands in that coach's outreach log as an Interested prospect, so it
//        shows on their dashboard and in AscendOS, and the owners and the
//        coach get an email.
// No auth: anyone with the link can use it, so it reveals nothing beyond a
// first name and last initial, caps every field and drops bot submissions.
const { getPool } = require('../_lib/db');
const { handleCors } = require('../_lib/cors');
const { sendEmail, escapeHtml, emailFrame, portalOrigin } = require('../_lib/email');
const { v4: uuidv4 } = require('uuid');

const GRADES = ['6th', '7th', '8th', '9th', '10th', '11th', '12th', 'Other'];
const INTERESTS = ['Ascend California', 'Ascend California Interp', 'Ascend Florida', 'Ascend Online', 'Not sure yet'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clip(v, n) {
  const s = typeof v === 'string' ? v.trim() : '';
  return s ? s.slice(0, n) : null;
}

async function findCoach(pool, code) {
  const { rows } = await pool.query(
    `SELECT r.id, r.first_name, r.last_name, r.referral_code, ca.email AS account_email
       FROM referrers r
       LEFT JOIN coach_accounts ca ON ca.referrer_id = r.id
      WHERE upper(r.referral_code) = upper($1) AND r.active = true
      LIMIT 1`,
    [code]
  );
  return rows[0] || null;
}

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;

  const code = String(req.query.code || '').trim();
  if (!/^[A-Za-z0-9_-]{2,40}$/.test(code)) return res.status(404).json({ error: 'Page not found' });

  const pool = getPool();
  let coach;
  try {
    coach = await findCoach(pool, code);
  } catch (err) {
    console.error('public/[code] lookup error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
  if (!coach) return res.status(404).json({ error: 'Page not found' });

  const publicCoach = {
    first_name: coach.first_name,
    last_initial: coach.last_name ? coach.last_name.trim().charAt(0).toUpperCase() : '',
    code: coach.referral_code,
  };

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.status(200).json(publicCoach);
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const b = req.body || {};
  // Honeypot: a hidden field people never fill. Answer as if it worked.
  if (b.website) return res.status(201).json({ message: 'Thanks! We will be in touch soon.' });

  const parentName = clip(b.parent_name, 120);
  const parentEmail = clip(b.parent_email, 200);
  const parentPhone = clip(b.parent_phone, 40);
  const studentName = clip(b.student_name, 120);
  const school = clip(b.school, 160);
  const grade = GRADES.includes(b.grade) ? b.grade : null;
  const interest = INTERESTS.includes(b.interest) ? b.interest : null;
  const message = clip(b.message, 1000);

  if (!studentName) return res.status(400).json({ error: "Please add the student's name." });
  if (!parentName) return res.status(400).json({ error: 'Please add a parent or guardian name.' });
  if (!parentEmail || !EMAIL_RE.test(parentEmail)) return res.status(400).json({ error: 'Please add a valid email address.' });

  const notes = [
    'Came in through the coach’s recruit page.',
    interest ? `Interested in: ${interest}.` : null,
    message ? `Message: ${message}` : null,
  ].filter(Boolean).join(' ');
  const today = new Date().toISOString().split('T')[0];

  try {
    // One request per family per coach per day is enough; a double submit
    // shouldn't create two prospects.
    const dup = await pool.query(
      `SELECT 1 FROM coach_outreach_log
        WHERE coach_id = $1 AND lower(parent_email) = lower($2)
          AND contact_method = 'Recruit page' AND created_at > now() - interval '1 day'
        LIMIT 1`,
      [coach.id, parentEmail]
    );
    if (dup.rowCount === 0) {
      await pool.query(
        `INSERT INTO coach_outreach_log
           (coach_id, prospect_id, contact_name, contact_method, status, notes,
            grade, school, follow_up_date, parent_name, parent_email, parent_phone)
         VALUES ($1, $2, $3, 'Recruit page', 'Interested', $4, $5, $6, $7, $8, $9, $10)`,
        [coach.id, uuidv4(), studentName, notes, grade, school, today, parentName, parentEmail, parentPhone]
      );
    }
  } catch (err) {
    console.error('public/[code] insert error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }

  // Tell the team and the coach. Failures are logged and never shown to the
  // family: the request is already saved.
  const coachName = `${coach.first_name || ''} ${coach.last_name || ''}`.trim();
  const rows = [
    ['Student', studentName],
    ['Grade', grade],
    ['School', school],
    ['Interested in', interest],
    ['Parent', parentName],
    ['Email', parentEmail],
    ['Phone', parentPhone],
    ['Message', message],
  ].filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>`)
    .join('');
  const html = emailFrame({
    heading: `A family asked Ascend to reach out`,
    bodyHtml: `<p>${escapeHtml(parentName)} filled in ${escapeHtml(coachName)}'s recruit page (code ${escapeHtml(coach.referral_code)}).</p><table style="font-size:14px;border-collapse:collapse;">${rows}</table><p>It's in ${escapeHtml(coach.first_name || 'the coach')}'s outreach log as Interested, due for follow-up today.</p>`,
    buttonLabel: 'Open the coach portal',
    buttonUrl: `${portalOrigin(req)}/login`,
  });
  const owners = (process.env.OWNER_EMAILS || '').split(',').map((e) => e.trim()).filter(Boolean);
  const to = [...new Set([...owners, coach.account_email].filter(Boolean))];
  if (to.length) {
    await sendEmail({ to, subject: `Recruit page request: ${studentName} (via ${coachName})`, html, replyTo: parentEmail });
  }

  return res.status(201).json({ message: 'Thanks! Someone from Ascend will be in touch within a day or two.' });
};
