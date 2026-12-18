import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { createReading, deleteReading, listReadings, updateReading } from '../services/readingService.js';
import { isRealDateString } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const querySchema = z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      from: z.string().optional(),
      to: z.string().optional()
    });
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid pagination or date filter.' });
    const { from, to } = parsed.data;
    if ((from && !isRealDateString(from)) || (to && !isRealDateString(to))) {
      return res.status(400).json({ error: 'Dates must use YYYY-MM-DD format.' });
    }
    if (from && to && from > to) return res.status(400).json({ error: 'The start date must be before the end date.' });
    res.json(await listReadings(req.user.id, parsed.data));
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try { res.status(201).json({ reading: await createReading(req.user.id, req.body) }); }
  catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try { res.json({ reading: await updateReading(req.user.id, req.params.id, req.body) }); }
  catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try { res.json(await deleteReading(req.user.id, req.params.id)); }
  catch (error) { next(error); }
});

export default router;
