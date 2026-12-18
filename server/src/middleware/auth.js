import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../config/db.js';

export async function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please log in to continue.' });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const result = await pool.query(
      'SELECT id, name, email FROM users WHERE id = $1', [payload.sub]
    );
    if (!result.rowCount) return res.status(401).json({ error: 'Your session is no longer valid.' });
    req.user = result.rows[0];
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Your session is invalid or has expired. Please log in again.' });
    }
    next(error);
  }
}
