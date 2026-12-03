const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { getPool } = require('../_lib/db');
const { signToken } = require('../_lib/auth');
const { handleCors } = require('../_lib/cors');
const { sendEmail, emailFrame, portalOrigin } = require('../_lib/email');

// One function for both password jobs (the Vercel plan caps how many
// functions a deployment may have, so related routes share one):
//   POST { token, password }  set a password from an invite or reset link
//   POST { email }            email a reset link ("Forgot password?")
module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = req.body || {};
  if (body.token) return setPassword(req, res, body);
  if (body.email) return requestReset(req, res, body);
  return res.status(400).json({ error: 'Token and password, or an email, are required' });
};

async function setPassword(req, res, { token, password }) {
  if (!password) return res.status(400).json({ error: 'Token and password are required' });
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const pool = getPool();
  try {
    const { rows } = await pool.query(
      `SELECT id, referrer_id, role, invite_token_expires_at
       FROM coach_accounts
       WHERE invite_token = $1`,
      [token]
    );

    const account = rows[0];
    if (!account) {
      return res.status(400).json({ error: 'This link is no longer valid. Request a new one from the sign-in page.' });
    }
    if (new Date(account.invite_token_expires_at) < new Date()) {
      return res.status(400).json({ error: 'This link has expired. Request a new one from the sign-in page.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await pool.query(
      `UPDATE coach_accounts
       SET password_hash = $1, invite_token = NULL, invite_token_expires_at = NULL,
           last_login_at = NOW()
       WHERE id = $2`,
      [passwordHash, account.id]
    );

    const jwt = signToken({
      accountId: account.id,
      referrerId: account.referrer_id,
      role: account.role,
    });

    return res.status(200).json({ token: jwt, role: account.role });
  } catch (err) {
    console.error('Set password error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

const RESET_HOURS = 24;
const GENERIC = { message: "If that email has a portal account, a link to set your password is on its way. Check spam if it isn't there in a few minutes." };

async function requestReset(req, res, { email }) {
  const normalizedEmail = String(email).toLowerCase().trim();
  const pool = getPool();
  try {
    const { rows } = await pool.query(
      `SELECT ca.id, ca.invite_token_expires_at, r.first_name
       FROM coach_accounts ca
       LEFT JOIN referrers r ON r.id = ca.referrer_id
       WHERE ca.email = $1`,
      [normalizedEmail]
    );
    const account = rows[0];
    // Same answer whether or not the account exists, so the form can't be
    // used to find out who has one.
    if (!account) return res.status(200).json(GENERIC);

    // One link per two minutes: a double click or a bored visitor can't
    // flood the inbox.
    const now = Date.now();
    const issued = account.invite_token_expires_at
      ? new Date(account.invite_token_expires_at).getTime() - RESET_HOURS * 3600000
      : 0;
    if (now - issued < 2 * 60000) return res.status(200).json(GENERIC);

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(now + RESET_HOURS * 3600000);
    await pool.query(
      `UPDATE coach_accounts SET invite_token = $1, invite_token_expires_at = $2 WHERE id = $3`,
      [token, expiresAt, account.id]
    );

    const link = `${portalOrigin(req)}/setup-password?token=${token}&reset=1`;
    await sendEmail({
      to: normalizedEmail,
      subject: 'Set your Ascend Coach Portal password',
      html: emailFrame({
        heading: `Hi ${account.first_name || 'there'},`,
        bodyHtml: '<p style="margin:0;">Someone asked to set a new password for your Ascend Coach Portal account. Use the button below to choose one.</p>',
        buttonLabel: 'Set a new password',
        buttonUrl: link,
        footnote: `This link works for ${RESET_HOURS} hours. If you didn't ask for it, ignore this email and your password stays the same.`,
      }),
    });
    return res.status(200).json(GENERIC);
  } catch (err) {
    console.error('Password reset request error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
