import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_DIR = join(__dirname, '../../data');
const DB_PATH = join(DB_DIR, 'signals.db');

let _db = null;

export function getDb() {
  if (!_db) {
    if (!existsSync(DB_DIR)) mkdirSync(DB_DIR, { recursive: true });
    _db = new DatabaseSync(DB_PATH);
    _db.exec('PRAGMA journal_mode=WAL');
    _db.exec('PRAGMA foreign_keys=ON');
  }
  return _db;
}

export function initDb() {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS signals (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      symbol        TEXT    NOT NULL,
      direction     TEXT    NOT NULL CHECK(direction IN ('BUY','SELL')),
      entry_price   REAL    NOT NULL,
      stop_loss     REAL    NOT NULL,
      target_price  REAL    NOT NULL,
      entry_time    TEXT    NOT NULL,
      expiry_time   TEXT    NOT NULL,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
      status        TEXT    NOT NULL DEFAULT 'OPEN'
                    CHECK(status IN ('OPEN','TARGET_HIT','STOPLOSS_HIT','EXPIRED')),
      realized_roi  REAL
    )
  `);
  console.log('[DB] Initialized — signals.db ready.');
}
