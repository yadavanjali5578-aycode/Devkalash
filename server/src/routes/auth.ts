import { Router, Request, Response } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db } from '../db/schema.js';
import { AuthRequest, OWNER_ADMIN_NAME, getAdminEmail, requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const isProd = process.env.NODE_ENV === 'production';
const cookieOptions = {
  httpOnly: true,
  sameSite: (isProd ? 'none' : 'lax') as 'none' | 'lax',
  secure: isProd,
  maxAge: 7 * 86400 * 1000,
};

function verifyAdminSecret(submittedPassword: string, configuredSecret: string): boolean {
  if (/^\$2[aby]\$\d{2}\$/.test(configuredSecret)) {
    return bcrypt.compareSync(submittedPassword, configuredSecret);
  }
  const submittedDigest = crypto.createHash('sha256').update(submittedPassword, 'utf8').digest();
  const configuredDigest = crypto.createHash('sha256').update(configuredSecret, 'utf8').digest();
  return crypto.timingSafeEqual(submittedDigest, configuredDigest);
}

function handleCustomerRegister(req: Request, res: Response): void {
  try {
    const { name, email, password, phone } = (req.body || {}) as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      role?: string;
    };

    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      res.status(400).json({ error: 'Name, valid email, and password (6+ characters) are required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === getAdminEmail()) {
      res.status(403).json({ error: 'This email address is reserved and cannot be registered publicly.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    // Strictly enforce customer role server-side regardless of payload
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
  } catch (err) {
    console.error('[DevKalash Register Error]', err);
    res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
}

router.post('/signup', handleCustomerRegister);
router.post('/register', handleCustomerRegister);

router.post('/login', (req, res: Response) => {
  try {
    const { email, password } = (req.body || {}) as { email?: string; password?: string };
    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const adminEmail = getAdminEmail();

    if (normalizedEmail === adminEmail) {
      const adminPassword = (process.env.ADMIN_PASSWORD || '').trim();
      if (!adminPassword) {
        res.status(503).json({ error: 'Owner admin login is not configured on the server.' });
        return;
      }

      if (!verifyAdminSecret(password, adminPassword)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      let adminRow = db
        .prepare('SELECT id, name, email, password_hash, phone, role FROM users WHERE LOWER(email) = ?')
        .get(adminEmail) as
        | { id: number; name: string; email: string; password_hash: string; phone: string; role: string }
        | undefined;

      const desiredHash = /^\$2[aby]\$\d{2}\$/.test(adminPassword)
        ? adminPassword
        : bcrypt.hashSync(adminPassword, 12);

      if (!adminRow) {
        const inserted = db
          .prepare('INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)')
          .run(OWNER_ADMIN_NAME, adminEmail, desiredHash, '', 'admin');
        adminRow = {
          id: Number(inserted.lastInsertRowid),
          name: OWNER_ADMIN_NAME,
          email: adminEmail,
          password_hash: desiredHash,
          phone: '',
          role: 'admin',
        };
      } else if (
        adminRow.role !== 'admin' ||
        adminRow.name !== OWNER_ADMIN_NAME ||
        !bcrypt.compareSync(password, adminRow.password_hash)
      ) {
        db.prepare("UPDATE users SET name = ?, email = ?, password_hash = ?, role = 'admin' WHERE id = ?")
          .run(OWNER_ADMIN_NAME, adminEmail, desiredHash, adminRow.id);
      }

      const user = {
        id: adminRow.id,
        name: OWNER_ADMIN_NAME,
        email: adminEmail,
        phone: adminRow.phone || '',
        role: 'admin' as const,
      };

      const token = signToken(user);
      res.cookie('dk_token', token, cookieOptions);
      res.json({ user, token });
      return;
    }

    const row = db
      .prepare('SELECT id, name, email, password_hash, phone, role FROM users WHERE LOWER(email) = ?')
      .get(normalizedEmail) as
      | { id: number; name: string; email: string; password_hash: string; phone: string; role: 'customer' | 'admin' }
      | undefined;

    if (!row || !row.password_hash || !bcrypt.compareSync(password, row.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    // Strictly only the configured owner email may carry admin privileges
    if (row.role === 'admin') {
      db.prepare("UPDATE users SET role = 'customer' WHERE id = ?").run(row.id);
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: 'customer' as const,
    };

    const token = signToken(user);
    res.cookie('dk_token', token, cookieOptions);
    res.json({ user, token });
  } catch (err) {
    console.error('[DevKalash Login Error]', err);
    res.status(500).json({ error: 'Unable to sign in cleanly. Check server logs for details.' });
  }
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
