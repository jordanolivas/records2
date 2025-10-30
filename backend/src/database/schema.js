import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../../eternal-bonds.db');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize database schema
export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      username TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    CREATE TABLE IF NOT EXISTS creatures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT DEFAULT 'Unnamed Bond',
      health INTEGER DEFAULT 80,
      happiness INTEGER DEFAULT 60,
      trust INTEGER DEFAULT 10,
      age_days INTEGER DEFAULT 0,
      stage TEXT DEFAULT 'egg',
      mood TEXT DEFAULT 'neutral',
      player1_id INTEGER NOT NULL,
      player2_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      last_update INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (player1_id) REFERENCES users(id),
      FOREIGN KEY (player2_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS player_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      creature_id INTEGER NOT NULL,
      last_care_quality INTEGER DEFAULT 0,
      last_activity INTEGER DEFAULT (strftime('%s', 'now')),
      consistency_days INTEGER DEFAULT 0,
      echo_active INTEGER DEFAULT 0,
      echo_strength INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (creature_id) REFERENCES creatures(id),
      UNIQUE(user_id, creature_id)
    );

    CREATE TABLE IF NOT EXISTS care_actions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creature_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      action_type TEXT NOT NULL,
      health_change INTEGER DEFAULT 0,
      happiness_change INTEGER DEFAULT 0,
      trust_change INTEGER DEFAULT 0,
      timestamp INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (creature_id) REFERENCES creatures(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS action_cooldowns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      creature_id INTEGER NOT NULL,
      action_type TEXT NOT NULL,
      available_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (creature_id) REFERENCES creatures(id),
      UNIQUE(user_id, creature_id, action_type)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creature_id INTEGER NOT NULL,
      from_user_id INTEGER NOT NULL,
      to_user_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      read INTEGER DEFAULT 0,
      timestamp INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (creature_id) REFERENCES creatures(id),
      FOREIGN KEY (from_user_id) REFERENCES users(id),
      FOREIGN KEY (to_user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_care_actions_creature ON care_actions(creature_id, timestamp);
    CREATE INDEX IF NOT EXISTS idx_cooldowns_user ON action_cooldowns(user_id, creature_id);
    CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(to_user_id, read);
  `);

  console.log('✅ Database initialized');
}

export default db;
