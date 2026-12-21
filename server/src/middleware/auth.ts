import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { db } from '../db/schema.js';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: 'customer' | 'admin';
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export const OWNER_ADMIN_NAME = 'Anjali Yadav';

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'yadavanjali5578@gmail.com').trim().toLowerCase();
}

let runtimeDevSecret: string | null = null;

function getJwtSecret(): string {
  const configured = (process.env.JWT_SECRET || '').trim();
  if (configured) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }
  if (!runtimeDevSecret) {
    runtimeDevSecret = crypto.randomBytes(32).toString('hex');
    console.warn('[DevKalash Auth] JWT_SECRET env var not set; using ephemeral development key for this process.');
  }
  return runtimeDevSecret;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.dk_token) {
    return req.cookies.dk_token;
  }
  return null;
}

export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, getJwtSecret()) as AuthUser;
      req.user = decoded;
    } catch {
      // Invalid or expired token treated as guest
    }
  }
  next();
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthUser;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    const adminEmail = getAdminEmail();
    const tokenEmail = (req.user?.email || '').trim().toLowerCase();
    if (!req.user || req.user.role !== 'admin' || tokenEmail !== adminEmail) {
      res.status(403).json({ error: 'Forbidden: Owner admin access required.' });
      return;
    }

    const dbUser = db
      .prepare('SELECT id, email, role FROM users WHERE id = ?')
      .get(req.user.id) as { id: number; email: string; role: string } | undefined;

    if (!dbUser || dbUser.role !== 'admin' || dbUser.email.trim().toLowerCase() !== adminEmail) {
      res.status(403).json({ error: 'Forbidden: Owner admin access required.' });
      return;
    }

    next();
  });
}
