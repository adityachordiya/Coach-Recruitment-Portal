const { getPool } = require('../_lib/db');
const { requireAuth } = require('../_lib/auth');
const { handleCors } = require('../_lib/cors');
const { sendEmail, escapeHtml, emailFrame } = require('../_lib/email');

// Where "Ask for help" questions go. Kept here rather than a new function
// file: the portal is at Vercel's 12-function limit.
const HELP_TO = process.env.HELP_EMAIL || 'aditya.chordiya@ascendspeech.org';
const HELP_TOPICS = ["A family I'm recruiting", 'Camp details', 'My code or commission', 'The portal', 'Something else'];

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  let payload;
  try {
    payload = requireAuth(req);
  } catch (err) {
    return res.status(err.status || 401).json({ error: err.message });
  }

  const pool = getPool();

  // POST { action: 'help', topic, message, urgent, page }: email the question
  // to the Ascend team with the coach as reply-to.
  if (req.method === 'POST') {
    const { action, topic, message, urgent, page } = req.body || {};
    if (action !== 'help') return res.status(400).json({ error: 'Unknown action' });
    const text = String(message || '').trim();
    if (text.length < 3) return res.status(400).json({ error: 'Type your question first.' });
    if (text.length > 4000) return res.status(400).json({ error: 'Keep it under 4,000 characters.' });
    const safeTopic = HELP_TOPICS.includes(topic) ? topic : 'Something else';
    try {
      const { rows } = await pool.query(
        `SELECT r.first_name, r.last_name, r.referral_code, COALESCE(r.email, ca.email) AS email
         FROM coach_accounts ca LEFT JOIN referrers r ON ca.referrer_id = r.id
         WHERE ca.id = $1`,
        [payload.accountId]
      );
      const me = rows[0];
      if (!me) return res.status(404).json({ error: 'Account not found' });
      const name = `${me.first_name ?? ''} ${me.last_name ?? ''}`.trim() || me.email;
      const subject = `${urgent ? '[Waiting on you] ' : ''}Coach question from ${name}: ${safeTopic}`;
      const html = emailFrame({
        heading: `${escapeHtml(name)} asked for help`,
        bodyHtml: `
          <p style="margin:0 0 6px;color:#888;font-size:13px;">${escapeHtml(safeTopic)}${urgent ? ' &middot; <strong style="color:#A51C30;">a family is waiting on this</strong>' : ''}</p>
          <div style="white-space:pre-wrap;background:#F6F5F2;border-radius:8px;padding:14px 16px;color:#111;">${escapeHtml(text)}</div>
          <p style="margin:16px 0 0;font-size:13px;color:#666;">
            ${escapeHtml(name)} &middot; code ${escapeHtml(me.referral_code || 'none')} &middot; ${escapeHtml(me.email)}<br/>
            Sent from ${escapeHtml(String(page || '/').slice(0, 80))} in the coach portal.
          </p>`,
        footnote: 'Reply to this email to answer them directly.',
      });
      const result = await sendEmail({ to: HELP_TO, subject, html, replyTo: me.email });
      if (!result.sent) {
        return res.status(502).json({ error: `Couldn't send just now. Try again in a minute, or email ${HELP_TO}.` });
      }
      return res.status(200).json({ sent: true });
    } catch (err) {
      console.error('POST /coach/me help error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  try {
    const { rows } = await pool.query(
      `SELECT
         ca.id AS account_id,
         ca.role,
         r.id AS referrer_id,
         r.first_name,
         r.last_name,
         COALESCE(r.email, ca.email) AS email,
         r.referral_code
       FROM coach_accounts ca
       -- Owners need no referrer row (they recruit nobody), so this is a LEFT JOIN.
       LEFT JOIN referrers r ON ca.referrer_id = r.id
       WHERE ca.id = $1`,
      [payload.accountId]
    );

    if (!rows[0]) return res.status(404).json({ error: 'Account not found' });

    return res.status(200).json(rows[0]);
  } catch (err) {
    console.error('GET /coach/me error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
