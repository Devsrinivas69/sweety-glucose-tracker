import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;
export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
  // Keep one connection per warm serverless instance; Neon pooler handles concurrency.
  max: 1,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 8_000,
  allowExitOnIdle: true
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error);
});
