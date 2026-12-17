import { db } from './connection.js';

export function fnGetSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const result = {};
  for (const row of rows) {
    try {
      result[row.key] = JSON.parse(row.value);
    } catch {
      result[row.key] = row.value;
    }
  }
  return result;
}

export function fnSetSetting(key, value) {
  const serialized = JSON.stringify(value ?? '');
  db.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
  ).run(key, serialized);
}

export function fnGetSystemConfigMap() {
  const rows = db.prepare('SELECT key, value, description, updated_at FROM system_config ORDER BY key ASC').all();
  const map = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return { map, rows };
}

export function fnGetSystemConfigValue(key, fallback = '') {
  const row = db.prepare('SELECT value FROM system_config WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

export function fnGetSystemConfigNumber(key, fallback) {
  const raw = Number(fnGetSystemConfigValue(key, String(fallback)));
  return Number.isFinite(raw) && raw > 0 ? raw : fallback;
}

export function fnSetSystemConfig(key, value, description) {
  if (description !== undefined) {
    db.prepare(
      `INSERT INTO system_config (key, value, description, updated_at) VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, description = excluded.description, updated_at = datetime('now')`
    ).run(key, String(value ?? ''), String(description));
    return;
  }
  db.prepare(
    `INSERT INTO system_config (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
  ).run(key, String(value ?? ''));
}

export function fnFormatAlbum(row) {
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

export function fnParseStringList(value, fallback = []) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return fallback;
}

export function fnSlugifyUnique(text) {
  const baseSlug =
    String(text || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `album-${Date.now()}`;

  let slug = baseSlug;
  let suffix = 1;
  while (db.prepare('SELECT id FROM albums WHERE slug = ?').get(slug)) {
    slug = `${baseSlug}-${suffix++}`;
  }
  return slug;
}

export function fnValidateUsername(raw) {
  const trimmed = String(raw || '').trim();
  if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(trimmed)) {
    return {
      error: 'Username must be 3–40 characters using only letters, numbers, "_", ".", or "-".',
    };
  }
  return { value: trimmed };
}
