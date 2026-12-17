import {
  spGetAdminUserById,
  spGetAdminUserByUsername,
  spUpdateAdminCredentials,
} from '../database/procedures.js';
import {
  hashPassword,
  issueAuthSession,
  verifyPassword,
  verifyToken,
} from '../middleware/auth.js';
import { clearAttempts, isRateLimited, recordFailedAttempt } from '../middleware/rateLimit.js';

export function login(req, res) {
  if (isRateLimited(req, 'login')) {
    return res.status(429).json({ error: 'Too many login attempts. Please try again later.' });
  }
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = spGetAdminUserByUsername(username.trim());
  if (!user || !verifyPassword(password, user.password_hash)) {
    recordFailedAttempt(req, 'login');
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  clearAttempts(req, 'login');
  const token = issueAuthSession(res, user);
  res.json({
    authenticated: true,
    user: { id: user.id, username: user.username },
    token,
  });
}

export function forgotPassword(req, res) {
  if (isRateLimited(req, 'forgot-password')) {
    return res.status(429).json({ error: 'Too many password reset attempts. Please try again later.' });
  }

  const { username, newPassword, confirmPassword } = req.body || {};
  const trimmedUsername = typeof username === 'string' ? username.trim() : '';

  if (!trimmedUsername) {
    return res.status(400).json({ error: 'Existing username is required.' });
  }
  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const user = spGetAdminUserByUsername(trimmedUsername);
  if (!user) {
    recordFailedAttempt(req, 'forgot-password');
    return res.status(404).json({ error: 'Invalid username. Please enter your exact existing username.' });
  }

  const result = spUpdateAdminCredentials({
    userId: user.id,
    newPasswordHash: hashPassword(newPassword),
  });

  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }

  clearAttempts(req, 'forgot-password');
  clearAttempts(req, 'login');

  res.json({
    ok: true,
    username: user.username,
    message: 'Password updated successfully. Please sign in with your new password.',
  });
}

export function logout(_req, res) {
  res.clearCookie('pavan_admin_token', { path: '/' });
  res.json({ ok: true });
}

export function getMe(req, res) {
  const cookieToken = req.cookies?.pavan_admin_token;
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const decoded = verifyToken(cookieToken || bearerToken);
  if (!decoded) {
    return res.json({ authenticated: false, user: null });
  }

  const dbUser = spGetAdminUserById(decoded.id);
  if (!dbUser) {
    return res.json({ authenticated: false, user: null });
  }

  res.json({
    authenticated: true,
    user: { id: dbUser.id, username: dbUser.username },
  });
}
