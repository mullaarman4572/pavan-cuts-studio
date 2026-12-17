import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { DB_PATH, SCHEMA_PATH, ensureStorageDirectories } from '../config/env.js';

ensureStorageDirectories();

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function tableExists(tableName) {
  const row = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName);
  return Boolean(row);
}

function ensureColumn(tableName, columnName, columnDef) {
  if (!tableExists(tableName)) return;
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((col) => col.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef};`);
  }
}

// Migrate pre-existing tables before applying views/triggers
ensureColumn('admin_users', 'updated_at', "TEXT NOT NULL DEFAULT ''");
ensureColumn('settings', 'updated_at', "TEXT NOT NULL DEFAULT ''");

const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schemaSql);
db.exec('DROP VIEW IF EXISTS v_studio_metrics;');
