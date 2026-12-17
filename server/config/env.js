import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_DIR = path.resolve(__dirname, '..');
export const ROOT_DIR = path.resolve(SERVER_DIR, '..');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');
export const DATA_DIR = path.join(SERVER_DIR, 'data');
export const UPLOADS_DIR = path.join(SERVER_DIR, 'uploads');
export const SCHEMA_PATH = path.join(SERVER_DIR, 'database', 'schema.sql');

export const PORT = Number(process.env.PORT) || 5055;
export const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'portfolio.db');
export const AUTH_SECRET_FILE = path.join(DATA_DIR, '.auth_secret');

export function ensureStorageDirectories() {
  const dirs = [
    DATA_DIR,
    UPLOADS_DIR,
    path.join(UPLOADS_DIR, 'videos'),
    path.join(UPLOADS_DIR, 'thumbnails'),
    path.join(UPLOADS_DIR, 'avatars'),
    path.join(UPLOADS_DIR, 'seed'),
  ];
  for (const dir of dirs) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
