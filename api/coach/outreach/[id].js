const { getPool } = require('../../_lib/db');
const { requireAuth } = require('../../_lib/auth');
const { handleCors } = require('../../_lib/cors');

const VALID_STATUSES = ['Reached Out', 'No Response', 'Interested', 'Connected with Ascend Admin', 'Enrolled', 'Not Interested'];
const VALID_GRADES   = ['6th', '7th', '8th', '9th', '10th', '11th', '12th', 'Other'];

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== 'PATCH' && req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });

  let payload;
  try {
    payload = requireAuth(req);
  } catch (err) {
    return res.status(err.status || 401).json({ error: err.message });
  }

  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Entry ID is required' });

  // DELETE /api/coach/outreach/:prospectId removes a whole prospect (every
  // interaction logged for it). It lived in its own route before; sharing
  // this one keeps the deployment under the plan's function cap.
  if (req.method === 'DELETE') return deleteProspect(req, res, payload, id);

  const { status, notes, grade, school, follow_up_date,
          student_email, student_phone,
          parent_name, parent_email, parent_phone } = req.body || {};

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }
  if (grade !== undefined && grade !== null && !VALID_GRADES.includes(grade)) {
    return res.status(400).json({ error: `grade must be one of: ${VALID_GRADES.join(', ')}` });
  }

  const pool = getPool();
  try {
    const existing = await pool.query(
      `SELECT coach_id FROM coach_outreach_log WHERE id = $1`,
      [id]
    );
    if (!existing.rows[0]) return res.status(404).json({ error: 'Entry not found' });

    if (payload.role !== 'owner' && existing.rows[0].coach_id !== payload.referrerId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const fields = [];
    const values = [];
    let i = 1;

    if (status !== undefined)       { fields.push(`status = $${i++}`);         values.push(status); }
    if (notes !== undefined)        { fields.push(`notes = $${i++}`);           values.push(notes?.trim() || null); }
    if (grade !== undefined)        { fields.push(`grade = $${i++}`);           values.push(grade || null); }
    if (school !== undefined)       { fields.push(`school = $${i++}`);          values.push(school?.trim() || null); }
    if (follow_up_date !== undefined)  { fields.push(`follow_up_date = $${i++}`);  values.push(follow_up_date || null); }
    if (student_email !== undefined)   { fields.push(`student_email = $${i++}`);   values.push(student_email?.trim()  || null); }
    if (student_phone !== undefined)   { fields.push(`student_phone = $${i++}`);   values.push(student_phone?.trim()  || null); }
    if (parent_name !== undefined)     { fields.push(`parent_name = $${i++}`);     values.push(parent_name?.trim()    || null); }
    if (parent_email !== undefined)    { fields.push(`parent_email = $${i++}`);    values.push(parent_email?.trim()   || null); }
    if (parent_phone !== undefined)    { fields.push(`parent_phone = $${i++}`);    values.push(parent_phone?.trim()   || null); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'Provide at least one field to update' });
    }

    values.push(id);
    const { rows } = await pool.query(
      `UPDATE coach_outreach_log SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`,
      values
    );

    return res.status(200).json(rows[0]);
  } catch (err) {
    console.error('PATCH /coach/outreach/[id] error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

async function deleteProspect(req, res, payload, prospectId) {
  const pool = getPool();
  try {
    // A coach deletes only their own rows; prospect ids come from the client,
    // so never delete across coaches on an id alone. Owners may delete any.
    const params = payload.role === 'owner' ? [prospectId] : [prospectId, payload.referrerId];
    const { rowCount } = await pool.query(
      payload.role === 'owner'
        ? `DELETE FROM coach_outreach_log WHERE prospect_id = $1`
        : `DELETE FROM coach_outreach_log WHERE prospect_id = $1 AND coach_id = $2`,
      params
    );
    if (rowCount === 0) return res.status(404).json({ error: 'Prospect not found' });
    return res.status(200).json({ message: 'Prospect deleted' });
  } catch (err) {
    console.error('DELETE /coach/outreach/[id] error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
