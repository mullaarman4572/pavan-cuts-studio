import fs from 'node:fs';
import path from 'node:path';
import { db } from './connection.js';
import {
  fnFormatAlbum,
  fnGetSettingsMap,
  fnGetSystemConfigMap,
  fnGetSystemConfigValue,
  fnParseStringList,
  fnSetSetting,
  fnSetSystemConfig,
  fnSlugifyUnique,
  fnValidateUsername,
} from './functions.js';
import { UPLOADS_DIR } from '../config/env.js';

export function spGetPortfolioBundle() {
  const settings = fnGetSettingsMap();
  const albums = db
    .prepare('SELECT * FROM v_albums_with_counts ORDER BY sort_order ASC, id ASC')
    .all()
    .map(fnFormatAlbum);

  const allVideos = db
    .prepare('SELECT * FROM v_videos_detailed ORDER BY sort_order ASC, id DESC')
    .all();

  const showreel = allVideos.filter((v) => v.is_showreel === 1);
  const instagramHighlights = allVideos.filter((v) => v.is_instagram_highlight === 1);
  const services = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY id DESC').all();

  return {
    settings,
    albums,
    videos: allVideos,
    showreel: showreel.length > 0 ? showreel : allVideos.slice(0, 6),
    instagramHighlights: instagramHighlights.length > 0 ? instagramHighlights : allVideos.slice(0, 6),
    services,
    testimonials,
  };
}

export function spListAlbums() {
  return db
    .prepare('SELECT * FROM v_albums_with_counts ORDER BY sort_order ASC, id ASC')
    .all()
    .map(fnFormatAlbum);
}

export function spGetAlbumBySlugOrId(slugOrId) {
  const albumRow = db
    .prepare('SELECT * FROM albums WHERE slug = ? OR id = ?')
    .get(slugOrId, Number(slugOrId) || -1);
  if (!albumRow) return null;

  const videos = db
    .prepare('SELECT * FROM v_videos_detailed WHERE album_id = ? ORDER BY sort_order ASC, id DESC')
    .all(albumRow.id);

  return {
    ...fnFormatAlbum(albumRow),
    video_count: videos.length,
    videos,
  };
}

export function spGetAdminStats() {
  const albums = db.prepare('SELECT COUNT(*) AS count FROM albums').get().count;
  const videos = db.prepare('SELECT COUNT(*) AS count FROM videos').get().count;
  const services = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  const testimonials = db.prepare('SELECT COUNT(*) AS count FROM testimonials').get().count;
  const inquiries = db.prepare('SELECT COUNT(*) AS count FROM inquiries').get().count;
  const newInquiries = db.prepare("SELECT COUNT(*) AS count FROM inquiries WHERE status = 'new'").get().count;
  const mediaAssets = db.prepare('SELECT COUNT(*) AS count FROM media_assets').get().count;
  const recentInquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 8').all();

  return {
    albums,
    videos,
    services,
    testimonials,
    inquiries,
    newInquiries,
    mediaAssets,
    recentInquiries,
  };
}

export function spCreateAlbum(payload) {
  const { title, emoji, description, cover_image, cover_video, subcategories, sort_order, is_featured } =
    payload || {};
  if (!title?.trim()) return { error: 'Album title is required.', status: 400 };

  const slug = fnSlugifyUnique(title);
  const subArr = fnParseStringList(subcategories);
  const settings = fnGetSettingsMap();
  const defaultEmoji = fnGetSystemConfigValue('default_album_emoji', '🎬');
  const fallbackCover = (cover_image || settings.hero_poster_url || '').trim();

  const info = db
    .prepare(
      `INSERT INTO albums (slug, title, emoji, description, cover_image, cover_video, subcategories, sort_order, is_featured, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      title.trim(),
      (emoji || defaultEmoji).trim(),
      (description || '').trim(),
      fallbackCover,
      (cover_video || '').trim(),
      JSON.stringify(subArr),
      Number(sort_order) || 99,
      is_featured === false ? 0 : 1,
      new Date().toISOString()
    );

  const created = db.prepare('SELECT * FROM albums WHERE id = ?').get(Number(info.lastInsertRowid));
  return { data: { ...fnFormatAlbum(created), video_count: 0 }, status: 201 };
}

export function spUpdateAlbum(id, payload) {
  const existing = db.prepare('SELECT * FROM albums WHERE id = ?').get(id);
  if (!existing) return { error: 'Album not found.', status: 404 };

  const { title, emoji, description, cover_image, cover_video, subcategories, sort_order, is_featured } =
    payload || {};
  const subArr =
    subcategories !== undefined
      ? fnParseStringList(subcategories)
      : JSON.parse(existing.subcategories || '[]');

  db.prepare(
    `UPDATE albums
     SET title = ?, emoji = ?, description = ?, cover_image = ?, cover_video = ?, subcategories = ?, sort_order = ?, is_featured = ?
     WHERE id = ?`
  ).run(
    title !== undefined ? String(title).trim() : existing.title,
    emoji !== undefined ? String(emoji).trim() : existing.emoji,
    description !== undefined ? String(description).trim() : existing.description,
    cover_image !== undefined ? String(cover_image).trim() : existing.cover_image,
    cover_video !== undefined ? String(cover_video).trim() : existing.cover_video,
    JSON.stringify(subArr),
    sort_order !== undefined ? Number(sort_order) : existing.sort_order,
    is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured,
    id
  );

  const updated = db.prepare('SELECT * FROM v_albums_with_counts WHERE id = ?').get(id);
  return { data: fnFormatAlbum(updated), status: 200 };
}

export function spDeleteAlbum(id) {
  const info = db.prepare('DELETE FROM albums WHERE id = ?').run(id);
  if (info.changes === 0) return { error: 'Album not found.', status: 404 };
  return { data: { ok: true }, status: 200 };
}

export function spListVideos() {
  return db.prepare('SELECT * FROM v_videos_detailed ORDER BY id DESC').all();
}

export function spCreateVideo(payload) {
  const {
    album_id,
    title,
    description,
    subcategory,
    thumbnail_url,
    video_url,
    instagram_url,
    duration,
    views_label,
    is_showreel,
    is_instagram_highlight,
  } = payload || {};

  const album = db.prepare('SELECT * FROM albums WHERE id = ?').get(Number(album_id));
  if (!album) return { error: 'Valid album_id is required.', status: 400 };
  if (!title?.trim()) return { error: 'Video title is required.', status: 400 };

  const defaultDuration = fnGetSystemConfigValue('default_video_duration', '0:25');
  const defaultViews = fnGetSystemConfigValue('default_views_label', 'New');

  const info = db
    .prepare(
      `INSERT INTO videos (album_id, title, description, subcategory, thumbnail_url, video_url, instagram_url, duration, views_label, is_showreel, is_instagram_highlight, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
    )
    .run(
      Number(album_id),
      title.trim(),
      (description || '').trim(),
      (subcategory || 'Highlights').trim(),
      (thumbnail_url || album.cover_image || '').trim(),
      (video_url || album.cover_video || '').trim(),
      (instagram_url || '').trim(),
      (duration || defaultDuration).trim(),
      (views_label || defaultViews).trim(),
      is_showreel ? 1 : 0,
      is_instagram_highlight ? 1 : 0,
      new Date().toISOString()
    );

  const created = db
    .prepare('SELECT * FROM v_videos_detailed WHERE id = ?')
    .get(Number(info.lastInsertRowid));
  return { data: created, status: 201 };
}

export function spUpdateVideo(id, payload) {
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) return { error: 'Video not found.', status: 404 };

  const {
    album_id,
    title,
    description,
    subcategory,
    thumbnail_url,
    video_url,
    instagram_url,
    duration,
    views_label,
    is_showreel,
    is_instagram_highlight,
  } = payload || {};

  db.prepare(
    `UPDATE videos
     SET album_id = ?, title = ?, description = ?, subcategory = ?, thumbnail_url = ?, video_url = ?, instagram_url = ?, duration = ?, views_label = ?, is_showreel = ?, is_instagram_highlight = ?
     WHERE id = ?`
  ).run(
    album_id !== undefined ? Number(album_id) : existing.album_id,
    title !== undefined ? String(title).trim() : existing.title,
    description !== undefined ? String(description).trim() : existing.description,
    subcategory !== undefined ? String(subcategory).trim() : existing.subcategory,
    thumbnail_url !== undefined ? String(thumbnail_url).trim() : existing.thumbnail_url,
    video_url !== undefined ? String(video_url).trim() : existing.video_url,
    instagram_url !== undefined ? String(instagram_url).trim() : existing.instagram_url,
    duration !== undefined ? String(duration).trim() : existing.duration,
    views_label !== undefined ? String(views_label).trim() : existing.views_label,
    is_showreel !== undefined ? (is_showreel ? 1 : 0) : existing.is_showreel,
    is_instagram_highlight !== undefined
      ? is_instagram_highlight
        ? 1
        : 0
      : existing.is_instagram_highlight,
    id
  );

  const updated = db.prepare('SELECT * FROM v_videos_detailed WHERE id = ?').get(id);
  return { data: updated, status: 200 };
}

export function spDeleteVideo(id) {
  const info = db.prepare('DELETE FROM videos WHERE id = ?').run(id);
  if (info.changes === 0) return { error: 'Video not found.', status: 404 };
  return { data: { ok: true }, status: 200 };
}

export function spCreateService(payload) {
  const { title, icon, description, turnaround, starting_price, sort_order } = payload || {};
  if (!title?.trim()) return { error: 'Service title is required.', status: 400 };
  const info = db
    .prepare(
      'INSERT INTO services (title, icon, description, turnaround, starting_price, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(
      title.trim(),
      (icon || 'Film').trim(),
      (description || '').trim(),
      (turnaround || '24–48 hrs').trim(),
      (starting_price || 'Custom Quote').trim(),
      Number(sort_order) || 99
    );
  const created = db.prepare('SELECT * FROM services WHERE id = ?').get(Number(info.lastInsertRowid));
  return { data: created, status: 201 };
}

export function spUpdateService(id, payload) {
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  if (!existing) return { error: 'Service not found.', status: 404 };
  const { title, icon, description, turnaround, starting_price, sort_order } = payload || {};

  db.prepare(
    `UPDATE services
     SET title = ?, icon = ?, description = ?, turnaround = ?, starting_price = ?, sort_order = ?
     WHERE id = ?`
  ).run(
    title !== undefined ? String(title).trim() : existing.title,
    icon !== undefined ? String(icon).trim() : existing.icon,
    description !== undefined ? String(description).trim() : existing.description,
    turnaround !== undefined ? String(turnaround).trim() : existing.turnaround,
    starting_price !== undefined ? String(starting_price).trim() : existing.starting_price,
    sort_order !== undefined ? Number(sort_order) : existing.sort_order,
    id
  );
  return { data: db.prepare('SELECT * FROM services WHERE id = ?').get(id), status: 200 };
}

export function spDeleteService(id) {
  const info = db.prepare('DELETE FROM services WHERE id = ?').run(id);
  if (info.changes === 0) return { error: 'Service not found.', status: 404 };
  return { data: { ok: true }, status: 200 };
}

export function spCreateTestimonial(payload) {
  const { client_name, client_role, avatar_url, rating, review, event_type } = payload || {};
  if (!client_name?.trim() || !review?.trim()) {
    return { error: 'Client name and review text are required.', status: 400 };
  }
  const settings = fnGetSettingsMap();
  const info = db
    .prepare(
      `INSERT INTO testimonials (client_name, client_role, avatar_url, rating, review, event_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      client_name.trim(),
      (client_role || 'Verified Client').trim(),
      (avatar_url || settings.editor_avatar || '').trim(),
      Math.min(5, Math.max(1, Number(rating) || 5)),
      review.trim(),
      (event_type || 'Instagram Reel').trim(),
      new Date().toISOString()
    );
  const created = db
    .prepare('SELECT * FROM testimonials WHERE id = ?')
    .get(Number(info.lastInsertRowid));
  return { data: created, status: 201 };
}

export function spUpdateTestimonial(id, payload) {
  const existing = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
  if (!existing) return { error: 'Testimonial not found.', status: 404 };
  const { client_name, client_role, avatar_url, rating, review, event_type } = payload || {};

  db.prepare(
    `UPDATE testimonials
     SET client_name = ?, client_role = ?, avatar_url = ?, rating = ?, review = ?, event_type = ?
     WHERE id = ?`
  ).run(
    client_name !== undefined ? String(client_name).trim() : existing.client_name,
    client_role !== undefined ? String(client_role).trim() : existing.client_role,
    avatar_url !== undefined ? String(avatar_url).trim() : existing.avatar_url,
    rating !== undefined ? Math.min(5, Math.max(1, Number(rating) || 5)) : existing.rating,
    review !== undefined ? String(review).trim() : existing.review,
    event_type !== undefined ? String(event_type).trim() : existing.event_type,
    id
  );
  return { data: db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id), status: 200 };
}

export function spDeleteTestimonial(id) {
  const info = db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
  if (info.changes === 0) return { error: 'Testimonial not found.', status: 404 };
  return { data: { ok: true }, status: 200 };
}

export function spCreateInquiry(payload) {
  const { customer_name, email, phone, service, event_date, message } = payload || {};
  const cleanName = String(customer_name || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanPhone = String(phone || '').trim();
  const cleanService = String(service || '').trim();
  const cleanMessage = String(message || '').trim();

  if (!cleanName || !cleanService || !cleanMessage) {
    return { error: 'Name, service, and message are required.', status: 400 };
  }
  if (!cleanPhone && !cleanEmail) {
    return { error: 'Please provide either a Phone / WhatsApp number or an Email.', status: 400 };
  }

  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO inquiries (customer_name, email, phone, service, event_date, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`
    )
    .run(
      cleanName,
      cleanEmail,
      cleanPhone,
      cleanService,
      String(event_date || '').trim(),
      cleanMessage,
      now
    );

  const id = Number(info.lastInsertRowid);
  const bookingRef = `PCS-${id}`;
  return {
    data: {
      id,
      booking_ref: bookingRef,
      message: `Inquiry received! Your Booking ID is ${bookingRef}. Save it to track your booking status.`,
    },
    status: 201,
  };
}

export function spTrackInquiry({ booking_ref, contact }) {
  const rawRef = String(booking_ref || '').trim().toUpperCase();
  const rawContact = String(contact || '').trim();
  if (!rawRef || !rawContact) {
    return { error: 'Booking ID and Phone/Email are required.', status: 400 };
  }

  const match = rawRef.match(/^(?:PCS-)?(\d+)$/);
  if (!match) {
    return { error: 'Invalid Booking ID format (example: PCS-12).', status: 400 };
  }
  const id = Number(match[1]);
  const row = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  if (!row) {
    return { error: 'No inquiry found for that Booking ID and contact.', status: 404 };
  }

  const inputEmail = rawContact.toLowerCase();
  const rowEmail = String(row.email || '').trim().toLowerCase();
  const inputDigits = rawContact.replace(/\D/g, '');
  const rowDigits = String(row.phone || '').replace(/\D/g, '');

  const emailMatches = Boolean(rowEmail && inputEmail === rowEmail);
  const phoneMatches = Boolean(
    inputDigits.length >= 6 &&
      rowDigits.length >= 6 &&
      (rowDigits === inputDigits ||
        rowDigits.endsWith(inputDigits.slice(-10)) ||
        inputDigits.endsWith(rowDigits.slice(-10)))
  );

  if (!emailMatches && !phoneMatches) {
    return { error: 'No inquiry found for that Booking ID and contact.', status: 404 };
  }

  return {
    data: {
      id: row.id,
      booking_ref: `PCS-${row.id}`,
      customer_name: row.customer_name,
      service: row.service,
      event_date: row.event_date,
      status: row.status,
      created_at: row.created_at,
    },
    status: 200,
  };
}

export function spListInquiries() {
  return db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
}

export function spUpdateInquiryStatus(id, status) {
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(
    String(status || 'reviewed'),
    id
  );
  return db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
}

export function spDeleteInquiry(id) {
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
  return { ok: true };
}

export function spUpdateSettings(updates) {
  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const [key, value] of Object.entries(updates || {})) {
      fnSetSetting(key, value);
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
  return fnGetSettingsMap();
}

export function spGetSystemConfig() {
  return fnGetSystemConfigMap();
}

export function spUpdateSystemConfig(updates) {
  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const [key, value] of Object.entries(updates || {})) {
      if (value !== undefined && value !== null) {
        fnSetSystemConfig(key, String(value).trim());
      }
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
  return fnGetSystemConfigMap();
}

export function spRegisterMediaAsset({ folder, filename, url, mime_type, size_bytes }) {
  db.prepare(
    `INSERT INTO media_assets (folder, filename, url, mime_type, size_bytes, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(url) DO UPDATE SET size_bytes = excluded.size_bytes, mime_type = excluded.mime_type`
  ).run(folder, filename, url, mime_type || '', Number(size_bytes) || 0, new Date().toISOString());

  return db.prepare('SELECT * FROM media_assets WHERE url = ?').get(url);
}

export function spListMediaAssets(folder) {
  if (folder && folder !== 'all') {
    return db
      .prepare('SELECT * FROM media_assets WHERE folder = ? ORDER BY id DESC')
      .all(folder);
  }
  return db.prepare('SELECT * FROM media_assets ORDER BY id DESC').all();
}

export function spDeleteMediaAsset(id) {
  const asset = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
  if (!asset) return { error: 'Media asset not found.', status: 404 };

  db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
  if (asset.folder !== 'seed') {
    const filePath = path.join(UPLOADS_DIR, asset.folder, asset.filename);
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch {
      // ignore disk cleanup errors
    }
  }
  return { data: { ok: true }, status: 200 };
}

export function spGetAdminUserById(id) {
  return db.prepare('SELECT * FROM admin_users WHERE id = ?').get(id);
}

export function spGetAdminUserByUsername(username) {
  return db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
}

export function spUpdateAdminCredentials({ userId, newUsername, newPasswordHash }) {
  const existing = spGetAdminUserById(userId);
  if (!existing) return { error: 'Admin account not found.', status: 404 };

  let finalUsername = existing.username;
  if (typeof newUsername === 'string' && newUsername.trim() && newUsername.trim() !== existing.username) {
    const check = fnValidateUsername(newUsername);
    if (check.error) return { error: check.error, status: 400 };
    const duplicate = db
      .prepare('SELECT id FROM admin_users WHERE username = ? AND id != ?')
      .get(check.value, existing.id);
    if (duplicate) return { error: 'That username is already in use.', status: 409 };
    finalUsername = check.value;
  }

  const finalPass = newPasswordHash || existing.password_hash;

  db.prepare(
    `UPDATE admin_users
     SET username = ?, password_hash = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(finalUsername, finalPass, existing.id);

  return {
    data: {
      id: existing.id,
      username: finalUsername,
    },
    status: 200,
  };
}
