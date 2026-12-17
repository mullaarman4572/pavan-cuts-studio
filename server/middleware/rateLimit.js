import { fnGetSystemConfigNumber } from '../database/functions.js';

const authAttempts = new Map();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'local';
}

function getRateSettings() {
  return {
    windowMs: fnGetSystemConfigNumber('auth_window_minutes', 15) * 60 * 1000,
    maxAttempts: fnGetSystemConfigNumber('auth_max_attempts', 12),
  };
}

export function isRateLimited(req, bucket) {
  const { windowMs, maxAttempts } = getRateSettings();
  const key = `${bucket}:${getClientIp(req)}`;
  const now = Date.now();
  const recent = (authAttempts.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length === 0) authAttempts.delete(key);
  else authAttempts.set(key, recent);
  return recent.length >= maxAttempts;
}

export function recordFailedAttempt(req, bucket) {
  const { windowMs } = getRateSettings();
  const key = `${bucket}:${getClientIp(req)}`;
  const now = Date.now();
  const recent = (authAttempts.get(key) || []).filter((ts) => now - ts < windowMs);
  recent.push(now);
  authAttempts.set(key, recent);
}

export function clearAttempts(req, bucket) {
  authAttempts.delete(`${bucket}:${getClientIp(req)}`);
}
