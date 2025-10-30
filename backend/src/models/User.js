import db from '../database/schema.js';
import bcrypt from 'bcryptjs';

export class User {
  static create(email, password, username) {
    const passwordHash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(
      'INSERT INTO users (email, password_hash, username) VALUES (?, ?, ?)'
    );
    const result = stmt.run(email, passwordHash, username);
    return result.lastInsertRowid;
  }

  static findByEmail(email) {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  }

  static findById(id) {
    const stmt = db.prepare('SELECT id, email, username, created_at FROM users WHERE id = ?');
    return stmt.get(id);
  }

  static verifyPassword(password, hash) {
    return bcrypt.compareSync(password, hash);
  }

  static getAllUsers() {
    const stmt = db.prepare('SELECT id, email, username FROM users');
    return stmt.all();
  }
}
