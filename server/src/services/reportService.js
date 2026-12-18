import { pool } from '../config/db.js';
import { getReportRanges } from '../utils/dates.js';

async function loadPeriod(userId, range, includeReadings = false) {
  const aggregate = await pool.query(
    `SELECT MAX(value)::int AS highest, MIN(value)::int AS lowest,
            ROUND(AVG(value)::numeric, 1)::float AS average,
            COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, range.from, range.to]
  );
  const summary = aggregate.rows[0];
  const result = {
    ...summary,
    highest: summary.highest === null ? null : Number(summary.highest),
    lowest: summary.lowest === null ? null : Number(summary.lowest),
    average: summary.average === null ? null : Number(summary.average),
    from: range.from,
    to: range.to
  };

  if (includeReadings) {
    const readings = await pool.query(
      `SELECT id, reading_date AS date, slot, value
       FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
       ORDER BY CASE slot WHEN 'morning' THEN 1 WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3 ELSE 4 END`,
      [userId, range.from, range.to]
    );
    result.readings = readings.rows;
  }
  return result;
}

export async function getReports(userId, selectedDate) {
  const ranges = getReportRanges(selectedDate);
  const [daily, monthToDate, monthly] = await Promise.all([
    loadPeriod(userId, ranges.daily, true),
    loadPeriod(userId, ranges.monthToDate),
    loadPeriod(userId, ranges.monthly)
  ]);
  return { selectedDate, daily, monthToDate, monthly };
}
