import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getReports } from '../services/reportService.js';
import { isRealDateString, todayInIndia } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);
router.get('/', async (req, res, next) => {
  try {
    const date = req.query.date || todayInIndia();
    if (!isRealDateString(date)) return res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' });
    if (date > todayInIndia()) return res.status(400).json({ error: 'Date cannot be in the future.' });
    res.json(await getReports(req.user.id, date));
  } catch (error) { next(error); }
});
export default router;
