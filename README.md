# Ascend Coach Portal

Coach recruitment tracking portal for Ascend Speech & Debate. Coaches log outreach activity, track referral conversions, and owners get a weekly email digest.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Tailwind CSS (Vite) |
| Backend | Vercel Serverless Functions (`/api`) |
| Database | Postgres via Supabase |
| Auth | JWT (stored in localStorage) |
| Email | Resend |
| Hosting | Vercel |

---

## Local Development

### Prerequisites

- Node.js 18+
- [Vercel CLI](https://vercel.com/docs/cli): `npm i -g vercel`
- A Supabase project with the relevant tables (see Migrations below)
- A [Resend](https://resend.com) account

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill in env vars
cp .env.example .env.local
# Edit .env.local with your real values

# 3. Run migrations against your Supabase database
# (see Migrations section below)

# 4. Start the dev server (Vercel dev serves both frontend + API on port 3000)
npm run dev
```

Open http://localhost:3000

> **Note:** `npm run dev` runs `vercel dev`, which requires you to have linked the project (`vercel link`) or will prompt you to do so on first run. Alternatively, run `vite dev` (port 3001) for frontend-only work: API calls will proxy to port 3000 via the Vite proxy config.

---

## Environment Variables

Set these in Vercel's project settings (Production/Preview/Development) and locally in `.env.local`:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase Postgres connection string. Use the **pooler URL** (port 6543) for serverless. |
| `JWT_SECRET` | Random secret for signing JWTs. Generate: `openssl rand -hex 32` |
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com/api-keys). Sends invites, password resets, recruit-page requests and the weekly digest. If it's missing or rejected, invites still work: the owner gets the setup link to copy. |
| `OWNER_EMAILS` | Comma-separated emails for the weekly digest and recruit-page requests, e.g. `a@ascendspeech.org,b@ascendspeech.org` |
| `BREVO_API_KEY` | Optional. Fallback sender if Resend fails. |
| `HELP_EMAIL` | Optional. Where "Ask for help" questions go. Defaults to Aditya's address. |
| `PORTAL_URL` | Optional. The portal's public address for links in emails (e.g. `https://coaches.ascendspeech.org`). Defaults to the request's host. |

### Season settings

What coaches see about the season (goal, bonus tiers, key dates) and what families see on a coach's recruit page (`/r/<code>`) live in `src/config/season.js`. Lines marked `DECIDE` are Ascend's call; the dashboard hides the goal and tiers until they're filled in.

### The game layer

Points, levels and missions live in `src/lib/game.js` and are computed from the coach's own outreach rows, so nothing extra is stored.

- **XP:** +10 a new prospect, +5 a follow-up, +15 a prospect who reaches Interested, +25 a family handed off to Ascend, +100 an enrollment with the coach's code. Nine levels, Freshman Rep to Hall of Fame.
- **Weekly missions:** three a week, reset Monday (one for new prospects, one for follow-ups, one stretch that rotates). A week with all three done is a perfect week.
- **Team board:** this week's actions (everyone starts at zero on Monday) or season XP. `/api/coach/leaderboard` returns the counts XP is scored from; keep its SQL in step with `countsFromBoard` in `game.js`.
- **Activity:** a 12-week heatmap of days with something logged.

"Ask for help" (in the top bar and the dashboard's side rail) emails the question to `HELP_EMAIL` with the coach as reply-to, through `POST /api/coach/me`.

### Demo

`/demo` is the dashboard with made-up data and no server (`src/lib/demo.js`): handy for showing a new hire what they get, or checking a design change without an account. Nothing there is saved or sent.

### Vercel function count

The project is at 12 serverless functions under `api/`, the Hobby plan's limit. Add a route to an existing file (by method or query) before adding a new file.

---

## Migrations

The app expects two existing tables (`referrers`, `hub_referrals`) and creates two new ones.

### Run the migration

Connect to your Supabase database and run:

```bash
# Option A: Supabase SQL editor
# Paste the contents of migrations/001_create_coach_tables.sql

# Option B: psql
psql "$DATABASE_URL" -f migrations/001_create_coach_tables.sql
```

### What it creates

**`coach_outreach_log`**: Each contact attempt a coach makes:
- `id`, `coach_id` (→ referrers), `contact_name`, `contact_method`, `status`, `notes`, `created_at`

**`coach_accounts`**: Auth layer on top of referrers:
- `id`, `referrer_id` (→ referrers), `email`, `password_hash`, `role`, `invite_token`, `invite_token_expires_at`, `created_at`

---

## Creating the First Owner Account

After running migrations, manually insert an owner account in Supabase:

```sql
-- 1. Find the referrer_id for the owner
SELECT id FROM referrers WHERE email = 'aditya@ascendspeech.org';

-- 2. Insert owner account (they'll set their password via invite flow)
INSERT INTO coach_accounts (referrer_id, email, role, invite_token, invite_token_expires_at)
VALUES (
  '<referrer_id_from_above>',
  'aditya@ascendspeech.org',
  'owner',
  'initial-setup-token',
  NOW() + INTERVAL '7 days'
);
```

Then visit `/setup-password?token=initial-setup-token` to set the password.

---

## Deploy to Vercel

```bash
# 1. Push to GitHub
git push origin main

# 2. Import the repo in Vercel dashboard
#    vercel.com/new → import from GitHub

# 3. Set all environment variables in Vercel project settings

# 4. Deploy: Vercel auto-detects Vite and builds correctly
```

The `vercel.json` configures:
- **SPA rewrites**: all non-API routes serve `index.html` for React Router
- **Weekly cron**: `/api/cron/weekly-digest` runs every Monday at 8am PT (15:00 UTC)

---

## API Reference

### Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | none | Email + password → JWT |
| POST | `/api/auth/setup-password` | none | Invite token + password → sets password, returns JWT |
| POST | `/api/auth/invite` | Owner | Send invite email to a referrer |

### Coach

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/coach/me` | Coach/Owner | Current coach profile + referral code |
| POST | `/api/coach/me` | Coach | `{ action: 'help', topic, message, urgent }`: emails the question to `HELP_EMAIL`, reply-to the coach |
| GET | `/api/coach/leaderboard` | Coach/Owner | Every coach's counts for the team board and XP |
| GET | `/api/coach/referrals` | Coach/Owner | Referral count + list |
| GET | `/api/coach/outreach` | Coach/Owner | Outreach log entries |
| POST | `/api/coach/outreach` | Coach/Owner | Log a new outreach entry |
| PATCH | `/api/coach/outreach/:id` | Coach/Owner | Update status or notes |

### Admin

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/coaches` | Owner | All coaches with stats + outreach logs |

### Cron

| Method | Path | Description |
|---|---|---|
| GET | `/api/cron/weekly-digest` | Sends Monday digest email (Vercel-triggered) |

---

## Project Structure

```
/
├── api/                        # Vercel Serverless Functions
│   ├── _lib/
│   │   ├── db.js               # Postgres pool singleton
│   │   ├── auth.js             # JWT sign/verify helpers
│   │   └── cors.js             # CORS header utility
│   ├── auth/
│   │   ├── login.js
│   │   ├── setup-password.js
│   │   └── invite.js
│   ├── coach/
│   │   ├── me.js
│   │   ├── referrals.js
│   │   └── outreach/
│   │       ├── index.js        # GET + POST /api/coach/outreach
│   │       └── [id].js         # PATCH /api/coach/outreach/:id
│   ├── admin/
│   │   └── coaches.js
│   └── cron/
│       └── weekly-digest.js
├── src/                        # React frontend (Vite)
│   ├── components/
│   │   ├── Layout.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── StatusBadge.jsx
│   ├── lib/
│   │   ├── api.js              # Fetch wrapper with auth header
│   │   └── AuthContext.jsx     # Auth state + hooks
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── SetupPassword.jsx
│   │   ├── Dashboard.jsx
│   │   └── Admin.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── migrations/
│   └── 001_create_coach_tables.sql
├── vercel.json
├── .env.example
├── package.json
├── vite.config.js
└── tailwind.config.js
```
