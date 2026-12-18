import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';
import { todayInIndia } from '../src/utils/dates.js';

const email = 'demo@sweety.test';
const password = 'SweetyDemo123!';
const today = todayInIndia();
const todayDate = new Date(`${today}T00:00:00.000Z`);
const dateString = (date) => date.toISOString().slice(0, 10);

function shiftDate(date, days) {
  const shifted = new Date(date);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted;
}

// Five dates in the previous calendar month make the monthly report useful.
const previousMonth = new Date(Date.UTC(
  todayDate.getUTCFullYear(),
  todayDate.getUTCMonth() - 1,
  1
));
const previousMonthDates = [3, 9, 15, 21, 27].map((day) =>
  dateString(new Date(Date.UTC(
    previousMonth.getUTCFullYear(),
    previousMonth.getUTCMonth(),
    day
  )))
);

// Five recent dates in the current month, including today, exercise month-to-date
// and ensure the selected-day dashboard has all four measurement slots.
const currentMonthStart = new Date(Date.UTC(
  todayDate.getUTCFullYear(),
  todayDate.getUTCMonth(),
  1
));
const currentMonthDates = [9, 7, 4, 2, 0]
  .map((daysAgo) => dateString(shiftDate(todayDate, -daysAgo)))
  .filter((date) => date >= dateString(currentMonthStart));

const sampleDates = [...previousMonthDates, ...currentMonthDates];
const slots = [
  { slot: 'morning', base: 105 },
  { slot: 'after_breakfast', base: 142 },
  { slot: 'after_lunch', base: 130 },
  { slot: 'after_dinner', base: 119 }
];

const samples = sampleDates.flatMap((date, dayIndex) => {
  const variation = ((dayIndex % 5) - 2) * 3;
  // Keep today's After dinner slot open so the demo can exercise the create flow.
  const daySlots = date === today ? slots.slice(0, 3) : slots;
  return daySlots.map(({ slot, base }) => ({
    date,
    slot,
    value: base + variation
  }));
});

const client = await pool.connect();

try {
  await client.query('BEGIN');

  const passwordHash = await bcrypt.hash(password, 12);
  const userResult = await client.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
     RETURNING id`,
    ['Sweety Demo', email, passwordHash]
  );
  const userId = userResult.rows[0].id;

  for (const reading of samples) {
    await client.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, reading_date, slot)
       DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [userId, reading.date, reading.slot, reading.value]
    );
  }

  // Clear a previously seeded After dinner row for today as well, so reruns
  // remain idempotent and today's fourth slot is always available to demo.
  await client.query(
    `DELETE FROM readings
     WHERE user_id = $1 AND reading_date = $2 AND slot = 'after_dinner'`,
    [userId, today]
  );

  await client.query('COMMIT');
  console.log(`Seeded demo account: ${email} / ${password}`);
  console.log(`Created or updated ${samples.length} synthetic readings across ${sampleDates.length} dates.`);
  console.log(`Left today's After dinner slot open for the create-reading demo.`);
  console.log(`Demo date range: ${sampleDates[0]} to ${today} (IST).`);
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
