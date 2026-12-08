import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Operator from '../models/Operator.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const SESSION_MS = 8 * 60 * 60 * 1000;
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

// Failed attempts per IP address. Kept in memory, so it resets on restart.
const failures = new Map();

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  // The type check also blocks query injection such as { "email": { "$ne": null } }
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  let record = failures.get(req.ip);
  if (record && Date.now() > record.resetAt) record = undefined;
  if (record && record.count >= MAX_FAILURES) {
    return res.status(429).json({ message: 'Too many attempts. Try again in 15 minutes' });
  }

  const operator = await Operator.findOne({ email: email.trim().toLowerCase() });
  const valid = operator && (await bcrypt.compare(password, operator.passwordHash));

  if (!valid) {
    failures.set(req.ip, {
      count: (record?.count ?? 0) + 1,
      resetAt: record?.resetAt ?? Date.now() + LOCK_MS,
    });
    // Same message for a wrong email and a wrong password
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  failures.delete(req.ip);
  const token = jwt.sign({ id: operator.id, email: operator.email }, process.env.JWT_SECRET, {
    expiresIn: SESSION_MS / 1000,
  });
  res.cookie('token', token, { ...cookieOptions(), maxAge: SESSION_MS });
  res.json({ email: operator.email });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', cookieOptions());
  res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ email: req.operator.email });
});

export default router;
