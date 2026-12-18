const { getPool } = require('../_lib/db');
const { requireAuth } = require('../_lib/auth');
const { handleCors } = require('../_lib/cors');
const { fetchReferralData, getReferrerStats } = require('../_lib/referralData');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    requireAuth(req);
  } catch (err) {
    return res.status(err.status || 401).json({ error: err.message });
  }

  const pool = getPool();
  try {
    // Every coach with the counts the portal scores XP from (src/lib/game.js
    // countsFromBoard: keep the two in step), plus this week's actions for
    // the weekly board. A prospect is all rows sharing a prospect_id;
    // "interested" and "connected" count prospects that ever reached that
    // stage or beyond. The week starts Monday, Pacific time.
    const { rows: coaches } = await pool.query(`
      SELECT r.first_name, r.last_name, r.referral_code,
             COALESCE(s.logs, 0)       AS outreach_count,
             COALESCE(s.prospects, 0)  AS prospect_count,
             COALESCE(s.interested, 0) AS interested_count,
             COALESCE(s.connected, 0)  AS connected_count,
             COALESCE(s.week_logs, 0)  AS week_count
      FROM coach_accounts ca
      JOIN referrers r ON ca.referrer_id = r.id
      LEFT JOIN (
        SELECT coach_id,
               COUNT(*) AS logs,
               COUNT(DISTINCT COALESCE(prospect_id, id)) AS prospects,
               COUNT(DISTINCT COALESCE(prospect_id, id))
                 FILTER (WHERE status IN ('Interested', 'Connected with Ascend Admin', 'Enrolled')) AS interested,
               COUNT(DISTINCT COALESCE(prospect_id, id))
                 FILTER (WHERE status IN ('Connected with Ascend Admin', 'Enrolled')) AS connected,
               COUNT(*) FILTER (
                 WHERE contact_method <> 'Recruit page'
                   AND created_at >= (date_trunc('week', now() AT TIME ZONE 'America/Los_Angeles') AT TIME ZONE 'America/Los_Angeles')
               ) AS week_logs
        FROM coach_outreach_log
        GROUP BY coach_id
      ) s ON s.coach_id = r.id
    `);

    if (coaches.length === 0) return res.status(200).json([]);

    // Pull live referral data
    let refData = null;
    try {
      refData = await fetchReferralData();
    } catch (err) {
      console.error('Could not fetch referral data for leaderboard:', err.message);
    }

    // Build ranked list — primary sort: referral_count DESC, secondary: outreach_count DESC
    const ranked = coaches
      .map((coach) => {
        const stats = refData ? getReferrerStats(refData, coach.referral_code) : null;
        return {
          first_name:     coach.first_name,
          last_name:      coach.last_name,
          referral_code:  coach.referral_code,
          referral_count: stats?.stats.redemption_count ?? 0,
          outreach_count:   parseInt(coach.outreach_count, 10),
          prospect_count:   parseInt(coach.prospect_count, 10),
          interested_count: parseInt(coach.interested_count, 10),
          connected_count:  parseInt(coach.connected_count, 10),
          week_count:       parseInt(coach.week_count, 10),
        };
      })
      .sort((a, b) =>
        b.referral_count - a.referral_count ||
        b.outreach_count - a.outreach_count
      );

    return res.status(200).json(ranked);
  } catch (err) {
    console.error('GET /coach/leaderboard error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
