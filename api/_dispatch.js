import app from '../server/src/app.js';

// Keep this helper private: Vercel ignores underscore-prefixed files as routes.
export function dispatch(route) {
  return function handler(req, res) {
    const target = typeof route === 'function' ? route(req) : route;
    if (!target) {
      return res.status(400).json({ error: 'Missing route parameter.' });
    }

    // Route the rewritten function request through the existing Express router.
    req.url = target;
    return app(req, res);
  };
}
