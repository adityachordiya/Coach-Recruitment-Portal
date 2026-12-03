const crypto = require('crypto');
const { getPool } = require('../_lib/db');
const { requireOwner } = require('../_lib/auth');
const { handleCors } = require('../_lib/cors');
const { sendEmail, escapeHtml, emailFrame, portalOrigin } = require('../_lib/email');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    requireOwner(req);
  } catch (err) {
    return res.status(err.status || 401).json({ error: err.message });
  }

  const { email, role = 'coach' } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email is required' });
  if (!['coach', 'owner'].includes(role)) {
    return res.status(400).json({ error: 'Role must be coach or owner' });
  }

  const pool = getPool();
  try {
    const referrerResult = await pool.query(
      `SELECT id, first_name, last_name, referral_code FROM referrers WHERE lower(email) = $1 AND active = true`,
      [email.toLowerCase().trim()]
    );

    // Coaches must be on the referrers list (Ascend OS → Referral Management),
    // since their code is what credits enrollments. Owners need not be.
    if (referrerResult.rows.length === 0 && role !== 'owner') {
      return res.status(404).json({
        error: 'No active referrer with that email. Add them in Ascend OS → Referral Management first.',
      });
    }

    const referrer = referrerResult.rows[0] || null;
    const normalizedEmail = email.toLowerCase().trim();

    const existingResult = await pool.query(
      `SELECT id, password_hash FROM coach_accounts WHERE email = $1 OR ($2::uuid IS NOT NULL AND referrer_id = $2)`,
      [normalizedEmail, referrer?.id ?? null]
    );

    const inviteToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    if (existingResult.rows.length > 0) {
      const existing = existingResult.rows[0];
      if (existing.password_hash) {
        return res.status(409).json({ error: 'This coach already has an active account.' });
      }
      await pool.query(
        `UPDATE coach_accounts
         SET invite_token = $1, invite_token_expires_at = $2, role = $3
         WHERE id = $4`,
        [inviteToken, expiresAt, role, existing.id]
      );
    } else {
      await pool.query(
        `INSERT INTO coach_accounts (referrer_id, email, role, invite_token, invite_token_expires_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [referrer?.id ?? null, normalizedEmail, role, inviteToken, expiresAt]
      );
    }

    const setupLink = `${portalOrigin(req)}/setup-password?token=${inviteToken}`;
    const firstName = referrer ? referrer.first_name : 'there';
    const code = referrer?.referral_code;

    const html = emailFrame({
      heading: `Welcome to Ascend, ${escapeHtml(firstName)}!`,
      bodyHtml: `
        <p style="margin:0 0 12px;">You've been invited to the Ascend Coach Portal, your home base for bringing students to Ascend this season.</p>
        <p style="margin:0 0 6px;">Inside you'll find:</p>
        <ul style="margin:0 0 12px; padding-left:20px;">
          ${code ? `<li>Your referral code <strong>${escapeHtml(code)}</strong> and a personal recruit page to share with families</li>` : '<li>Your personal recruit page to share with families</li>'}
          <li>The season goal, bonus tiers and key dates</li>
          <li>A pipeline to track who you've reached out to and who to follow up with</li>
          <li>The recruiting playbook: what to say, objections, and when to hand a family to us</li>
        </ul>
        <p style="margin:0;">Set your password to get started. It takes a minute.</p>`,
      buttonLabel: 'Set up your account',
      buttonUrl: setupLink,
      footnote: "This link expires in 7 days. If you didn't expect this email, you can ignore it.",
    });

    const mail = await sendEmail({
      to: normalizedEmail,
      subject: "You're invited to the Ascend Coach Portal",
      html,
    });

    // The owner always gets the link back, so a coach can be onboarded by
    // text or DM even when no email provider is working.
    return res.status(200).json({
      message: mail.sent
        ? `Invite sent to ${normalizedEmail}`
        : `The invite email didn't send. Copy the setup link below and send it to ${normalizedEmail} yourself.`,
      email_sent: mail.sent,
      setup_link: setupLink,
      expires_at: expiresAt.toISOString(),
    });
  } catch (err) {
    console.error('Invite error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
