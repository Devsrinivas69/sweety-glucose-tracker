import { Router } from 'express';
import { z } from 'zod';
import { loginUser, registerUser } from '../services/authService.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must contain at least 2 characters.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72)
});
const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.')
});

function validate(schema, req, res) {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check your details.' });
    return null;
  }
  return parsed.data;
}

router.post('/register', async (req, res, next) => {
  try {
    const input = validate(registerSchema, req, res);
    if (!input) return;
    res.status(201).json(await registerUser(input));
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const input = validate(loginSchema, req, res);
    if (!input) return;
    res.json(await loginUser(input));
  } catch (error) { next(error); }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
export default router;
