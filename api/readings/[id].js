import { dispatch } from '../_dispatch.js';

export default dispatch((req) => {
  const rawId = req.query?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  if (typeof id !== 'string' || !id.trim()) return null;
  return `/api/readings/${encodeURIComponent(id)}`;
});
