/**
 * database.js — SQLite persistence via sql.js (pure JS/WASM, no native build required)
 *
 * Exposes a wrapper that mirrors the better-sqlite3 synchronous API so that
 * the route files don't need to change.
 */

import { createRequire } from 'module';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR  = join(__dirname, '../../data');
const DB_PATH   = join(DATA_DIR, 'digitalfriend.db');

/** Raw sql.js Database instance */
let _db = null;

/** Flush in-memory db to disk after every write */
function persist() {
  if (!_db) return;
  writeFileSync(DB_PATH, Buffer.from(_db.export()));
}

/**
 * Returns an object that mimics the better-sqlite3 API:
 *   db.prepare(sql).run(...args)
 *   db.prepare(sql).get(...args)   → one row | null
 *   db.prepare(sql).all(...args)   → row[]
 */
function createWrapper() {
  return {
    prepare(sql) {
      return {
        /** Execute a write statement and persist */
        run(...args) {
          _db.run(sql, args);
          persist();
        },
        /** Return first matching row or null */
        get(...args) {
          const stmt = _db.prepare(sql);
          stmt.bind(args);
          const row = stmt.step() ? stmt.getAsObject() : null;
          stmt.free();
          return row;
        },
        /** Return all matching rows */
        all(...args) {
          const stmt = _db.prepare(sql);
          stmt.bind(args);
          const rows = [];
          while (stmt.step()) rows.push(stmt.getAsObject());
          stmt.free();
          return rows;
        },
      };
    },
  };
}

let _wrapper = null;

/** Call once at server startup (async because sql.js loads a WASM module) */
export async function initDB() {
  mkdirSync(DATA_DIR, { recursive: true });

  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();

  _db = existsSync(DB_PATH)
    ? new SQL.Database(readFileSync(DB_PATH))
    : new SQL.Database();

  // Schema
  _db.run('PRAGMA foreign_keys = ON');
  _db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL DEFAULT 'New Conversation',
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    )
  `);
  _db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id          TEXT PRIMARY KEY,
      session_id  TEXT NOT NULL,
      role        TEXT NOT NULL,
      content     TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    )
  `);
  _db.run('CREATE INDEX IF NOT EXISTS idx_msg_session ON messages(session_id)');
  _db.run('CREATE INDEX IF NOT EXISTS idx_sess_updated ON sessions(updated_at)');

  persist();
  _wrapper = createWrapper();
  console.log('✅ sql.js SQLite database ready →', DB_PATH);
}

/** Returns the better-sqlite3-compatible wrapper */
export function getDB() {
  if (!_wrapper) throw new Error('Database not initialized. Call initDB() first.');
  return _wrapper;
}
