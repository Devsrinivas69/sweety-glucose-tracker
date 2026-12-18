import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';
import { todayInIndia } from '../src/utils/dates.js';

const email = 'demo@sweety.test';
const password = 'SweetyDemo123!';
const today = todayInIndia();
const samples = [
  { date: today, slot: 'morning', value: 108 },
  { date: today, slot: 'after_breakfast', value: 146 },
  { date: today, slot: 'after_lunch', value: 132 },
  { date: today, slot: 'after_dinner', value: 121 }
];

try {
  const passwordHash = await bcrypt.hash(password, 12);
  const userResult = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
     RETURNING id`,
    ['Sweety Demo', email, passwordHash]
  );
  const userId = userResult.rows[0].id;
  for (const reading of samples) {
    await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, reading_date, slot) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [userId, reading.date, reading.slot, reading.value]
    );
  }
  console.log(`Seeded demo account: ${email} / ${password}`);
} catch (error) {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
