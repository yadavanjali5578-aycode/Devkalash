import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db/schema.js';
import { AuthRequest, requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const isProd = process.env.NODE_ENV === 'production';
const cookieOptions = {
  httpOnly: true,
  sameSite: (isProd ? 'none' : 'lax') as 'none' | 'lax',
  secure: isProd,
  maxAge: 7 * 86400 * 1000,
};

router.post('/signup', (req, res: Response) => {
  const { name, email, password, phone } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
  };

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({ error: 'Name, valid email, and password (6+ characters) are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const hash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), normalizedEmail, hash, (phone || '').trim(), 'customer');

  const user = {
    id: Number(result.lastInsertRowid),
    name: name.trim(),
    email: normalizedEmail,
    phone: (phone || '').trim(),
    role: 'customer' as const,
  };

  const token = signToken(user);
  res.cookie('dk_token', token, cookieOptions);
  res.status(201).json({ user, token });
});

router.post('/login', (req, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email?.trim() || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const row = db
    .prepare('SELECT id, name, email, password_hash, phone, role FROM users WHERE email = ?')
    .get(email.trim().toLowerCase()) as
    | { id: number; name: string; email: string; password_hash: string; phone: string; role: 'customer' | 'admin' }
    | undefined;

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const user = {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
  };

  const token = signToken(user);
  res.cookie('dk_token', token, cookieOptions);
  res.json({ user, token });
});

router.post('/logout', (_req, res: Response) => {
  res.clearCookie('dk_token', {
    httpOnly: true,
    sameSite: cookieOptions.sameSite,
    secure: cookieOptions.secure,
  });
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req: AuthRequest, res: Response) => {
  const user = db
    .prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?')
    .get(req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({ user });
});

router.put('/profile', requireAuth, (req: AuthRequest, res: Response) => {
  const { name, phone } = req.body as { name?: string; phone?: string };
  if (!name?.trim()) {
    res.status(400).json({ error: 'Name cannot be empty.' });
    return;
  }
  db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(name.trim(), (phone || '').trim(), req.user!.id);
  const user = db
    .prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?')
    .get(req.user!.id);
  res.json({ user });
});

export default router;
