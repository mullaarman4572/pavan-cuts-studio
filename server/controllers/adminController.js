import path from 'node:path';
import {
  spCreateAlbum,
  spCreateService,
  spCreateTestimonial,
  spCreateVideo,
  spDeleteAlbum,
  spDeleteInquiry,
  spDeleteMediaAsset,
  spDeleteService,
  spDeleteTestimonial,
  spDeleteVideo,
  spGetAdminStats,
  spGetAdminUserById,
  spGetSystemConfig,
  spListAlbums,
  spListInquiries,
  spListMediaAssets,
  spListVideos,
  spRegisterMediaAsset,
  spUpdateAdminCredentials,
  spUpdateAlbum,
  spUpdateInquiryStatus,
  spUpdateService,
  spUpdateSettings,
  spUpdateSystemConfig,
  spUpdateTestimonial,
  spUpdateVideo,
} from '../database/procedures.js';
import { hashPassword, issueAuthSession, verifyPassword } from '../middleware/auth.js';

export function getStats(_req, res) {
  res.json(spGetAdminStats());
}

export function uploadMedia(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided.' });
  }
  const relDir = path.basename(path.dirname(req.file.path));
  const url = `/uploads/${relDir}/${req.file.filename}`;
  const asset = spRegisterMediaAsset({
    folder: relDir,
    filename: req.file.filename,
    url,
    mime_type: req.file.mimetype,
    size_bytes: req.file.size,
  });
  res.json({
    url,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
    asset,
  });
}

export function listMediaAssets(req, res) {
  res.json(spListMediaAssets(req.query.folder));
}

export function deleteMediaAsset(req, res) {
  const result = spDeleteMediaAsset(Number(req.params.id));
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

// Albums
export function listAlbums(_req, res) {
  res.json(spListAlbums());
}

export function createAlbum(req, res) {
  const result = spCreateAlbum(req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.status(result.status).json(result.data);
}

export function updateAlbum(req, res) {
  const result = spUpdateAlbum(Number(req.params.id), req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

export function deleteAlbum(req, res) {
  const result = spDeleteAlbum(Number(req.params.id));
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

// Videos
export function listVideos(_req, res) {
  res.json(spListVideos());
}

export function createVideo(req, res) {
  const result = spCreateVideo(req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.status(result.status).json(result.data);
}

export function updateVideo(req, res) {
  const result = spUpdateVideo(Number(req.params.id), req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

export function deleteVideo(req, res) {
  const result = spDeleteVideo(Number(req.params.id));
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

// Services
export function createService(req, res) {
  const result = spCreateService(req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.status(result.status).json(result.data);
}

export function updateService(req, res) {
  const result = spUpdateService(Number(req.params.id), req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

export function deleteService(req, res) {
  const result = spDeleteService(Number(req.params.id));
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

// Testimonials
export function createTestimonial(req, res) {
  const result = spCreateTestimonial(req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.status(result.status).json(result.data);
}

export function updateTestimonial(req, res) {
  const result = spUpdateTestimonial(Number(req.params.id), req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

export function deleteTestimonial(req, res) {
  const result = spDeleteTestimonial(Number(req.params.id));
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
}

// Settings & System Config
export function updateSettings(req, res) {
  res.json(spUpdateSettings(req.body));
}

export function getSystemConfig(_req, res) {
  res.json(spGetSystemConfig());
}

export function updateSystemConfig(req, res) {
  res.json(spUpdateSystemConfig(req.body));
}

// Inquiries
export function listInquiries(_req, res) {
  res.json(spListInquiries());
}

export function updateInquiryStatus(req, res) {
  res.json(spUpdateInquiryStatus(Number(req.params.id), req.body?.status));
}

export function deleteInquiry(req, res) {
  res.json(spDeleteInquiry(Number(req.params.id)));
}

// Security Credentials
export function updateCredentials(req, res) {
  const { currentPassword, newUsername, newPassword } = req.body || {};
  if (!currentPassword) {
    return res.status(400).json({ error: 'Current password is required.' });
  }
  const user = spGetAdminUserById(req.admin.id);
  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  const wantsUsernameChange =
    typeof newUsername === 'string' && newUsername.trim() && newUsername.trim() !== user.username;
  const wantsPasswordChange = typeof newPassword === 'string' && newPassword.length > 0;

  if (!wantsUsernameChange && !wantsPasswordChange) {
    return res.status(400).json({
      error: 'Enter a new username or a new password to update.',
    });
  }
  if (wantsPasswordChange && newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }

  const result = spUpdateAdminCredentials({
    userId: user.id,
    newUsername: wantsUsernameChange ? newUsername : undefined,
    newPasswordHash: wantsPasswordChange ? hashPassword(newPassword) : undefined,
  });

  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }

  const updatedUser = { id: result.data.id, username: result.data.username };
  const token = issueAuthSession(res, updatedUser);
  res.json({
    ok: true,
    user: updatedUser,
    token,
  });
}
