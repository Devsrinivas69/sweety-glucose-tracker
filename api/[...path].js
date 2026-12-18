import app from '../server/src/app.js';

// Vercel routes /api/* requests to this catch-all Node.js Function. Preserve
// the /api prefix if the platform passes only the catch-all remainder.
export default function handler(req, res) {
  const requestPath = req.url || '/';
  if (!/^\/api(?:\/|\?|$)/.test(requestPath)) {
    req.url = `/api${requestPath.startsWith('/') ? requestPath : `/${requestPath}`}`;
  }
  return app(req, res);
}
