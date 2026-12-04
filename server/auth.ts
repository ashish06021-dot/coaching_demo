import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';

const AUTH_SECRET = process.env.AUTH_SECRET || 'vidyaverse-local-dev-secret-change-in-production';

export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone?: string | null;
  avatar_url?: string | null;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signToken(user: AuthUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): { sub: string; role: UserRole; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.sub || !parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  const qToken = req.query.token;
  if (typeof qToken === 'string' && qToken.trim()) {
    return qToken.trim();
  }
  return null;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const decoded = verifyToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Session expired or invalid token.' });
    return;
  }
  const row = db
    .prepare('SELECT id, email, role, full_name, phone, avatar_url FROM users WHERE id = ?')
    .get(decoded.sub) as AuthUser | undefined;
  if (!row) {
    res.status(401).json({ error: 'User account not found.' });
    return;
  }
  req.user = row;
  next();
}

export function requireRoles(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access denied. Required role: ${roles.join(' or ')}.`,
      });
      return;
    }
    next();
  };
}

export function getStudentForUser(userId: string) {
  return db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId) as any;
}

export function getTeacherForUser(userId: string) {
  return db.prepare('SELECT * FROM teachers WHERE user_id = ?').get(userId) as any;
}

export function getChildrenForParent(parentUserId: string) {
  return db
    .prepare(
      `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url, ps.relation
       FROM parent_students ps
       JOIN students s ON s.id = ps.student_id
       JOIN users u ON u.id = s.user_id
       WHERE ps.parent_user_id = ?`
    )
    .all(parentUserId) as any[];
}

export function canAccessStudent(user: AuthUser, studentId: string): boolean {
  if (user.role === 'admin' || user.role === 'teacher') return true;
  if (user.role === 'student') {
    const stu = getStudentForUser(user.id);
    return Boolean(stu && stu.id === studentId);
  }
  if (user.role === 'parent') {
    const link = db
      .prepare('SELECT id FROM parent_students WHERE parent_user_id = ? AND student_id = ?')
      .get(user.id, studentId);
    return Boolean(link);
  }
  return false;
}
