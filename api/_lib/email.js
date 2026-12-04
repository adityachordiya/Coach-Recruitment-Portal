// One way to send email from the portal. Resend first (the weekly digest
// already uses it), Brevo as a fallback, and a plain { sent: false } when
// neither works, so a caller can hand the link to a person instead of failing.
//
// History: invites went through Brevo only, and Brevo marked the portal's key
// inactive on 2026-08-07, so every invite after that failed with a 500 and
// nobody could join. Never let an email failure block onboarding again.
const FROM_EMAIL = 'noreply@ascendspeech.org';
const FROM_NAME = 'Ascend Coach Portal';

async function sendWithResend({ to, subject, html, replyTo }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: 'RESEND_API_KEY not set' };
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (res.ok) return { ok: true };
  const body = await res.json().catch(() => ({}));
  return { ok: false, error: `Resend ${res.status}: ${body.message || body.name || 'error'}` };
}

async function sendWithBrevo({ to, subject, html, replyTo }) {
  const key = process.env.BREVO_API_KEY;
  if (!key) return { ok: false, error: 'BREVO_API_KEY not set' };
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { accept: 'application/json', 'api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: FROM_NAME, email: FROM_EMAIL },
      to: (Array.isArray(to) ? to : [to]).map((email) => ({ email })),
      subject,
      htmlContent: html,
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
    }),
  });
  if (res.ok) return { ok: true };
  const body = await res.json().catch(() => ({}));
  return { ok: false, error: `Brevo ${res.status}: ${body.message || 'error'}` };
}

/**
 * Sends one email. Never throws.
 * @returns {Promise<{ sent: boolean, provider?: string, errors: string[] }>}
 */
async function sendEmail(msg) {
  const errors = [];
  for (const [provider, send] of [['resend', sendWithResend], ['brevo', sendWithBrevo]]) {
    try {
      const r = await send(msg);
      if (r.ok) return { sent: true, provider, errors };
      errors.push(r.error);
    } catch (err) {
      errors.push(`${provider}: ${err.message}`);
    }
  }
  console.error('Email not sent:', errors.join(' | '));
  return { sent: false, errors };
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// The shared frame every portal email uses: wordmark, a heading, body HTML,
// an optional button.
function emailFrame({ heading, bodyHtml, buttonLabel, buttonUrl, footnote }) {
  return `
    <div style="font-family: Inter, system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #111;">
      <div style="margin-bottom: 28px;">
        <span style="font-size: 20px; font-weight: 700; color: #A51C30;">Ascend</span>
        <span style="font-size: 20px; font-weight: 400; color: #111;"> Coach Portal</span>
      </div>
      <h2 style="font-size: 22px; font-weight: 600; margin: 0 0 12px;">${heading}</h2>
      <div style="font-size: 15px; line-height: 1.6; color: #444;">${bodyHtml}</div>
      ${buttonUrl ? `
      <a href="${buttonUrl}" style="display: inline-block; margin-top: 20px; background: #A51C30; color: #fff; font-size: 15px; font-weight: 600; text-decoration: none; padding: 14px 28px; border-radius: 8px;">${buttonLabel}</a>` : ''}
      ${footnote ? `<p style="font-size: 13px; color: #888; margin: 24px 0 0;">${footnote}</p>` : ''}
    </div>`;
}

function portalOrigin(req) {
  if (process.env.PORTAL_URL) return process.env.PORTAL_URL.replace(/\/$/, '');
  const protocol = req.headers['x-forwarded-proto'] || 'https';
  return `${protocol}://${req.headers.host}`;
}

module.exports = { sendEmail, escapeHtml, emailFrame, portalOrigin };
