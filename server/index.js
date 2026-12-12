import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, UPLOADS_DIR, getSettingsMap, setSetting } from './db.js';
import { seedDatabase } from './seed.js';
import { hashPassword, verifyPassword, signToken, verifyToken, requireAdmin } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

seedDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 5055;

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

// Serve uploaded media cleanly with range support for MP4 scrubbing
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    acceptRanges: true,
    maxAge: '1h',
  })
);

// Multer storage for video, thumbnail & avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const requested = req.query.folder || req.body?.folder || '';
    let folder = 'thumbnails';
    if (requested === 'videos' || file.mimetype.startsWith('video/')) {
      folder = 'videos';
    } else if (requested === 'avatars') {
      folder = 'avatars';
    }
    const target = path.join(UPLOADS_DIR, folder);
    fs.mkdirSync(target, { recursive: true });
    cb(null, target);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || (file.mimetype.startsWith('video/') ? '.mp4' : '.png');
    const safeBase = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40) || 'media';
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 250 * 1024 * 1024, // 250 MB max
  },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype.startsWith('video/') ||
      file.mimetype.startsWith('image/') ||
      /\.(mp4|mov|webm|m4v|jpg|jpeg|png|webp|gif)$/i.test(file.originalname);
    if (!ok) {
      return cb(new Error('Only video (MP4/WebM/MOV) and image (PNG/JPG/WebP) files are allowed.'));
    }
    cb(null, true);
  },
});

function formatAlbum(row) {
  let subcategories = [];
  try {
    subcategories = JSON.parse(row.subcategories || '[]');
  } catch {
    subcategories = [];
  }
  return {
    ...row,
    subcategories,
    is_featured: Boolean(row.is_featured),
  };
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `album-${Date.now()}`;
}

// ==========================================
// PUBLIC API
// ==========================================
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/portfolio', (_req, res) => {
  const settings = getSettingsMap();
  const albumsRaw = db
    .prepare(
      `SELECT a.*, COUNT(v.id) AS video_count
       FROM albums a
       LEFT JOIN videos v ON v.album_id = a.id
       GROUP BY a.id
       ORDER BY a.sort_order ASC, a.id ASC`
    )
    .all();

  const albums = albumsRaw.map(formatAlbum);
  const allVideos = db
    .prepare(
      `SELECT v.*, a.title AS album_title, a.slug AS album_slug, a.emoji AS album_emoji
       FROM videos v
       JOIN albums a ON a.id = v.album_id
       ORDER BY v.sort_order ASC, v.id DESC`
    )
    .all();

  const showreel = allVideos.filter((v) => v.is_showreel === 1);
  const instagramHighlights = allVideos.filter((v) => v.is_instagram_highlight === 1);
  const services = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY id DESC').all();

  res.json({
    settings,
    albums,
    videos: allVideos,
    showreel: showreel.length > 0 ? showreel : allVideos.slice(0, 6),
    instagramHighlights: instagramHighlights.length > 0 ? instagramHighlights : allVideos.slice(0, 6),
    services,
    testimonials,
  });
});

app.get('/api/albums', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*, COUNT(v.id) AS video_count
       FROM albums a
       LEFT JOIN videos v ON v.album_id = a.id
       GROUP BY a.id
       ORDER BY a.sort_order ASC, a.id ASC`
    )
    .all();
  res.json(rows.map(formatAlbum));
});

app.get('/api/albums/:slug', (req, res) => {
  const albumRow = db.prepare('SELECT * FROM albums WHERE slug = ? OR id = ?').get(req.params.slug, Number(req.params.slug) || -1);
  if (!albumRow) {
    return res.status(404).json({ error: 'Album not found' });
  }
  const videos = db
    .prepare(
      `SELECT v.*, a.title AS album_title, a.slug AS album_slug, a.emoji AS album_emoji
       FROM videos v
       JOIN albums a ON a.id = v.album_id
       WHERE v.album_id = ?
       ORDER BY v.sort_order ASC, v.id DESC`
    )
    .all(albumRow.id);

  res.json({
    ...formatAlbum(albumRow),
    video_count: videos.length,
    videos,
  });
});

app.post('/api/inquiries', (req, res) => {
  const { customer_name, email, phone, service, event_date, message } = req.body || {};
  if (!customer_name?.trim() || !service?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Name, service, and message are required.' });
  }
  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO inquiries (customer_name, email, phone, service, event_date, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`
    )
    .run(
      customer_name.trim(),
      (email || '').trim(),
      (phone || '').trim(),
      service.trim(),
      (event_date || '').trim(),
      message.trim(),
      now
    );

  res.status(201).json({
    id: Number(info.lastInsertRowid),
    message: 'Inquiry received! We will get back to you shortly.',
  });
});

// ==========================================
// AUTH API
// ==========================================
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username.trim());
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  const token = signToken({ id: user.id, username: user.username });
  res.cookie('pavan_admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7,
    path: '/',
  });
  res.json({
    authenticated: true,
    user: { id: user.id, username: user.username },
    token,
  });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('pavan_admin_token', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const cookieToken = req.cookies?.pavan_admin_token;
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const user = verifyToken(cookieToken || bearerToken);
  if (!user) {
    return res.json({ authenticated: false, user: null });
  }
  res.json({ authenticated: true, user: { id: user.id, username: user.username } });
});

// ==========================================
// ADMIN API (Protected)
// ==========================================
app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const albums = db.prepare('SELECT COUNT(*) AS count FROM albums').get().count;
  const videos = db.prepare('SELECT COUNT(*) AS count FROM videos').get().count;
  const services = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  const testimonials = db.prepare('SELECT COUNT(*) AS count FROM testimonials').get().count;
  const inquiries = db.prepare('SELECT COUNT(*) AS count FROM inquiries').get().count;
  const newInquiries = db.prepare("SELECT COUNT(*) AS count FROM inquiries WHERE status = 'new'").get().count;
  const recentInquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 5').all();

  res.json({
    albums,
    videos,
    services,
    testimonials,
    inquiries,
    newInquiries,
    recentInquiries,
  });
});

app.post('/api/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided.' });
  }
  const relDir = path.basename(path.dirname(req.file.path));
  const url = `/uploads/${relDir}/${req.file.filename}`;
  res.json({
    url,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

// Albums CRUD
app.get('/api/admin/albums', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*, COUNT(v.id) AS video_count
       FROM albums a
       LEFT JOIN videos v ON v.album_id = a.id
       GROUP BY a.id
       ORDER BY a.sort_order ASC, a.id ASC`
    )
    .all();
  res.json(rows.map(formatAlbum));
});

app.post('/api/admin/albums', requireAdmin, (req, res) => {
  const { title, emoji, description, cover_image, cover_video, subcategories, sort_order, is_featured } = req.body || {};
  if (!title?.trim()) {
    return res.status(400).json({ error: 'Album title is required.' });
  }
  let baseSlug = slugify(title);
  let slug = baseSlug;
  let suffix = 1;
  while (db.prepare('SELECT id FROM albums WHERE slug = ?').get(slug)) {
    slug = `${baseSlug}-${suffix++}`;
  }
  const subArr = Array.isArray(subcategories)
    ? subcategories.map((s) => String(s).trim()).filter(Boolean)
    : String(subcategories || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const info = db
    .prepare(
      `INSERT INTO albums (slug, title, emoji, description, cover_image, cover_video, subcategories, sort_order, is_featured, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      title.trim(),
      (emoji || '🎬').trim(),
      (description || '').trim(),
      (cover_image || '/uploads/seed/trending-reels.png').trim(),
      (cover_video || '').trim(),
      JSON.stringify(subArr),
      Number(sort_order) || 99,
      is_featured === false ? 0 : 1,
      new Date().toISOString()
    );

  const created = db.prepare('SELECT * FROM albums WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({ ...formatAlbum(created), video_count: 0 });
});

app.put('/api/admin/albums/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM albums WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Album not found.' });

  const { title, emoji, description, cover_image, cover_video, subcategories, sort_order, is_featured } = req.body || {};
  const subArr = Array.isArray(subcategories)
    ? subcategories.map((s) => String(s).trim()).filter(Boolean)
    : typeof subcategories === 'string'
    ? subcategories.split(',').map((s) => s.trim()).filter(Boolean)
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

  const updated = db.prepare('SELECT * FROM albums WHERE id = ?').get(id);
  const count = db.prepare('SELECT COUNT(*) AS count FROM videos WHERE album_id = ?').get(id).count;
  res.json({ ...formatAlbum(updated), video_count: count });
});

app.delete('/api/admin/albums/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM albums WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Album not found.' });
  res.json({ ok: true });
});

// Videos CRUD
app.get('/api/admin/videos', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT v.*, a.title AS album_title, a.slug AS album_slug, a.emoji AS album_emoji
       FROM videos v
       JOIN albums a ON a.id = v.album_id
       ORDER BY v.id DESC`
    )
    .all();
  res.json(rows);
});

app.post('/api/admin/videos', requireAdmin, (req, res) => {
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
  } = req.body || {};

  const album = db.prepare('SELECT * FROM albums WHERE id = ?').get(Number(album_id));
  if (!album) return res.status(400).json({ error: 'Valid album_id is required.' });
  if (!title?.trim()) return res.status(400).json({ error: 'Video title is required.' });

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
      (thumbnail_url || album.cover_image || '/uploads/seed/trending-reels.png').trim(),
      (video_url || album.cover_video || '/uploads/seed/reel-trending-1.mp4').trim(),
      (instagram_url || '').trim(),
      (duration || '0:25').trim(),
      (views_label || 'New').trim(),
      is_showreel ? 1 : 0,
      is_instagram_highlight ? 1 : 0,
      new Date().toISOString()
    );

  const created = db
    .prepare(
      `SELECT v.*, a.title AS album_title, a.slug AS album_slug, a.emoji AS album_emoji
       FROM videos v
       JOIN albums a ON a.id = v.album_id
       WHERE v.id = ?`
    )
    .get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.put('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Video not found.' });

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
  } = req.body || {};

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
    is_instagram_highlight !== undefined ? (is_instagram_highlight ? 1 : 0) : existing.is_instagram_highlight,
    id
  );

  const updated = db
    .prepare(
      `SELECT v.*, a.title AS album_title, a.slug AS album_slug, a.emoji AS album_emoji
       FROM videos v
       JOIN albums a ON a.id = v.album_id
       WHERE v.id = ?`
    )
    .get(id);
  res.json(updated);
});

app.delete('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM videos WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Video not found.' });
  res.json({ ok: true });
});

// Services CRUD
app.post('/api/admin/services', requireAdmin, (req, res) => {
  const { title, icon, description, turnaround, starting_price } = req.body || {};
  if (!title?.trim() || !description?.trim()) {
    return res.status(400).json({ error: 'Title and description are required.' });
  }
  const info = db
    .prepare(
      'INSERT INTO services (title, icon, description, turnaround, starting_price, sort_order) VALUES (?, ?, ?, ?, ?, 99)'
    )
    .run(
      title.trim(),
      (icon || 'Film').trim(),
      description.trim(),
      (turnaround || '24–48 hrs').trim(),
      (starting_price || 'Custom Quote').trim()
    );
  const created = db.prepare('SELECT * FROM services WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Service not found.' });

  const { title, icon, description, turnaround, starting_price } = req.body || {};
  db.prepare(
    'UPDATE services SET title = ?, icon = ?, description = ?, turnaround = ?, starting_price = ? WHERE id = ?'
  ).run(
    title !== undefined ? String(title).trim() : existing.title,
    icon !== undefined ? String(icon).trim() : existing.icon,
    description !== undefined ? String(description).trim() : existing.description,
    turnaround !== undefined ? String(turnaround).trim() : existing.turnaround,
    starting_price !== undefined ? String(starting_price).trim() : existing.starting_price,
    id
  );
  res.json(db.prepare('SELECT * FROM services WHERE id = ?').get(id));
});

app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Service not found.' });
  res.json({ ok: true });
});

// Testimonials CRUD
app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
  const { client_name, client_role, avatar_url, rating, review, event_type } = req.body || {};
  if (!client_name?.trim() || !review?.trim()) {
    return res.status(400).json({ error: 'Client name and review are required.' });
  }
  const info = db
    .prepare(
      `INSERT INTO testimonials (client_name, client_role, avatar_url, rating, review, event_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      client_name.trim(),
      (client_role || 'Verified Client').trim(),
      (avatar_url || '/uploads/seed/editor-portrait.png').trim(),
      Math.min(5, Math.max(1, Number(rating) || 5)),
      review.trim(),
      (event_type || 'Instagram Reel').trim(),
      new Date().toISOString()
    );
  res.status(201).json(db.prepare('SELECT * FROM testimonials WHERE id = ?').get(Number(info.lastInsertRowid)));
});

app.put('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Testimonial not found.' });
  const { client_name, client_role, avatar_url, rating, review, event_type } = req.body || {};
  db.prepare(
    'UPDATE testimonials SET client_name = ?, client_role = ?, avatar_url = ?, rating = ?, review = ?, event_type = ? WHERE id = ?'
  ).run(
    client_name !== undefined ? String(client_name).trim() : existing.client_name,
    client_role !== undefined ? String(client_role).trim() : existing.client_role,
    avatar_url !== undefined ? String(avatar_url).trim() : existing.avatar_url,
    rating !== undefined ? Math.min(5, Math.max(1, Number(rating) || 5)) : existing.rating,
    review !== undefined ? String(review).trim() : existing.review,
    event_type !== undefined ? String(event_type).trim() : existing.event_type,
    id
  );
  res.json(db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id));
});

app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM testimonials WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Testimonial not found.' });
  res.json({ ok: true });
});

// Settings update
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const updates = req.body || {};
  for (const [key, value] of Object.entries(updates)) {
    setSetting(key, value);
  }
  res.json(getSettingsMap());
});

// Inquiries management
app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all());
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(String(status || 'reviewed'), id);
  res.json(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id));
});

app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Change admin password
app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.admin.id);
  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
  res.json({ ok: true });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Server error' });
});

// Production SPA fallback
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Pavan Cuts Studio API running on http://localhost:${PORT}`);
});
