import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { AUTH_SECRET_FILE } from '../config/env.js';
import { fnGetSystemConfigNumber } from '../database/functions.js';

function getAuthSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (fs.existsSync(AUTH_SECRET_FILE)) {
    return fs.readFileSync(AUTH_SECRET_FILE, 'utf8').trim();
  }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(path.dirname(AUTH_SECRET_FILE), { recursive: true });
  fs.writeFileSync(AUTH_SECRET_FILE, secret, { mode: 0o600 });
  return secret;
}

const AUTH_SECRET = getAuthSecret();

export function getSessionTtlMs() {
  const days = fnGetSystemConfigNumber('session_ttl_days', 7);
  return days * 24 * 60 * 60 * 1000;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!password || !stored || typeof stored !== 'string') return false;
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const keyBuffer = Buffer.from(key, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}

export function signToken(payload) {
  const data = {
    ...payload,
    exp: Date.now() + getSessionTtlMs(),
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function issueAuthSession(res, user) {
  const token = signToken({ id: user.id, username: user.username });
  res.cookie('pavan_admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: getSessionTtlMs(),
    path: '/',
  });
  return token;
}

export function requireAdmin(req, res, next) {
  const cookieToken = req.cookies?.pavan_admin_token;
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const user = verifyToken(cookieToken || bearerToken);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized. Please log in as admin.' });
  }
  req.admin = user;
  next();
}
