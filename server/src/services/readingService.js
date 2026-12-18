import { pool } from '../config/db.js';
import { todayInIndia } from '../utils/dates.js';
import { SLOT_LABELS, validateReadingPayload } from '../utils/readingRules.js';

function throwValidation(errors) {
  const firstError = Object.values(errors)[0];
  const error = new Error(firstError || 'Reading is invalid.');
  error.status = 400;
  error.details = errors;
  throw error;
}

async function lockUserDate(client, userId, date) {
  // hashtext produces int4 values and this transaction-scoped lock serializes writes for this user/date.
  await client.query('SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))', [userId, date]);
}

function handleDuplicate(error, slot) {
  if (error.code === '23505') {
    const label = SLOT_LABELS[slot] || 'selected slot';
    const conflict = new Error(`You already have an ${label} reading for this date.`);
    conflict.status = 409;
    throw conflict;
  }
  throw error;
}

export async function createReading(userId, payload) {
  const normalized = validateReadingPayload(payload, todayInIndia());
  if (Object.keys(normalized.errors).length) throwValidation(normalized.errors);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await lockUserDate(client, userId, normalized.date);
    const duplicate = await client.query(
      'SELECT 1 FROM readings WHERE user_id = $1 AND reading_date = $2 AND slot = $3',
      [userId, normalized.date, normalized.slot]
    );
    if (duplicate.rowCount) {
      const error = new Error(`You already have an ${SLOT_LABELS[normalized.slot]} reading for this date.`);
      error.status = 409;
      throw error;
    }
    const count = await client.query(
      'SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1 AND reading_date = $2',
      [userId, normalized.date]
    );
    if (count.rows[0].total >= 4) {
      const error = new Error('You can add only 4 readings per day.');
      error.status = 409;
      throw error;
    }
    const { rows } = await client.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, reading_date AS date, slot, value, created_at, updated_at`,
      [userId, normalized.date, normalized.slot, normalized.value]
    );
    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    handleDuplicate(error, normalized.slot);
  } finally {
    client.release();
  }
}

export async function updateReading(userId, readingId, payload) {
  const normalized = validateReadingPayload(payload, todayInIndia());
  if (Object.keys(normalized.errors).length) throwValidation(normalized.errors);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const current = await client.query(
      'SELECT id, reading_date::text AS date FROM readings WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [readingId, userId]
    );
    if (!current.rowCount) {
      const error = new Error('Reading not found.');
      error.status = 404;
      throw error;
    }

    const datesToLock = [...new Set([current.rows[0].date, normalized.date])].sort();
    for (const date of datesToLock) await lockUserDate(client, userId, date);

    const duplicate = await client.query(
      `SELECT 1 FROM readings WHERE user_id = $1 AND reading_date = $2
       AND slot = $3 AND id <> $4`,
      [userId, normalized.date, normalized.slot, readingId]
    );
    if (duplicate.rowCount) {
      const error = new Error(`You already have an ${SLOT_LABELS[normalized.slot]} reading for this date.`);
      error.status = 409;
      throw error;
    }
    const count = await client.query(
      `SELECT COUNT(*)::int AS total FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND id <> $3`,
      [userId, normalized.date, readingId]
    );
    if (count.rows[0].total >= 4) {
      const error = new Error('You can add only 4 readings per day.');
      error.status = 409;
      throw error;
    }

    const { rows } = await client.query(
      `UPDATE readings SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING id, reading_date AS date, slot, value, created_at, updated_at`,
      [normalized.date, normalized.slot, normalized.value, readingId, userId]
    );
    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    handleDuplicate(error, normalized.slot);
  } finally {
    client.release();
  }
}

export async function deleteReading(userId, readingId) {
  const result = await pool.query(
    'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
    [readingId, userId]
  );
  if (!result.rowCount) {
    const error = new Error('Reading not found.');
    error.status = 404;
    throw error;
  }
  return { deleted: true };
}

export async function listReadings(userId, { page = 1, limit = 20, from, to } = {}) {
  const offset = (page - 1) * limit;
  const conditions = ['user_id = $1'];
  const values = [userId];
  if (from) { values.push(from); conditions.push(`reading_date >= $${values.length}`); }
  if (to) { values.push(to); conditions.push(`reading_date <= $${values.length}`); }
  values.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT id, reading_date AS date, slot, value, created_at, updated_at
     FROM readings WHERE ${conditions.join(' AND ')}
     ORDER BY reading_date DESC, CASE slot
       WHEN 'morning' THEN 1 WHEN 'after_breakfast' THEN 2
       WHEN 'after_lunch' THEN 3 ELSE 4 END
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values
  );
  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM readings WHERE ${conditions.join(' AND ')}`,
    values.slice(0, -2)
  );
  return { readings: rows, page, limit, total: totalResult.rows[0].total };
}
