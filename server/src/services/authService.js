import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';

function issueToken(user) {
  return jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );
    const user = rows[0];
    return { user, token: issueToken(user) };
  } catch (error) {
    if (error.code === '23505') {
      const conflict = new Error('An account with this email already exists.');
      conflict.status = 409;
      throw conflict;
    }
    throw error;
  }
}

export async function loginUser({ email, password }) {
  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash FROM users WHERE email = $1',
    [email.trim().toLowerCase()]
  );
  const user = rows[0];
  const matches = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!matches) {
    const error = new Error('Email or password is incorrect.');
    error.status = 401;
    throw error;
  }
  const safeUser = { id: user.id, name: user.name, email: user.email };
  return { user: safeUser, token: issueToken(safeUser) };
}
