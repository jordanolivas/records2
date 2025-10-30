import db from '../database/schema.js';

export class Creature {
  static create(player1Id, player2Id) {
    const stmt = db.prepare(
      'INSERT INTO creatures (player1_id, player2_id) VALUES (?, ?)'
    );
    const result = stmt.run(player1Id, player2Id);

    // Initialize player sessions for both players
    const sessionStmt = db.prepare(
      'INSERT INTO player_sessions (user_id, creature_id) VALUES (?, ?)'
    );
    sessionStmt.run(player1Id, result.lastInsertRowid);
    sessionStmt.run(player2Id, result.lastInsertRowid);

    return result.lastInsertRowid;
  }

  static findById(id) {
    const stmt = db.prepare('SELECT * FROM creatures WHERE id = ?');
    return stmt.get(id);
  }

  static findByPlayerId(playerId) {
    const stmt = db.prepare(
      'SELECT * FROM creatures WHERE player1_id = ? OR player2_id = ?'
    );
    return stmt.get(playerId, playerId);
  }

  static updateStats(creatureId, stats) {
    const fields = [];
    const values = [];

    if (stats.health !== undefined) {
      fields.push('health = ?');
      values.push(Math.max(0, Math.min(100, stats.health)));
    }
    if (stats.happiness !== undefined) {
      fields.push('happiness = ?');
      values.push(Math.max(0, Math.min(100, stats.happiness)));
    }
    if (stats.trust !== undefined) {
      fields.push('trust = ?');
      values.push(Math.max(0, Math.min(100, stats.trust)));
    }
    if (stats.mood !== undefined) {
      fields.push('mood = ?');
      values.push(stats.mood);
    }
    if (stats.stage !== undefined) {
      fields.push('stage = ?');
      values.push(stats.stage);
    }
    if (stats.name !== undefined) {
      fields.push('name = ?');
      values.push(stats.name);
    }

    fields.push('last_update = ?');
    values.push(Math.floor(Date.now() / 1000));
    values.push(creatureId);

    const stmt = db.prepare(
      `UPDATE creatures SET ${fields.join(', ')} WHERE id = ?`
    );
    stmt.run(...values);
  }

  static updateAge(creatureId) {
    const creature = this.findById(creatureId);
    const now = Math.floor(Date.now() / 1000);
    const daysPassed = Math.floor((now - creature.created_at) / 86400);

    const stmt = db.prepare('UPDATE creatures SET age_days = ? WHERE id = ?');
    stmt.run(daysPassed, creatureId);

    return daysPassed;
  }

  static getStage(trust) {
    if (trust < 21) return 'egg';
    if (trust < 51) return 'youth';
    if (trust < 81) return 'adult';
    return 'synchronized';
  }

  static getMood(health, happiness) {
    const avg = (health + happiness) / 2;
    if (avg >= 80) return 'joyful';
    if (avg >= 60) return 'content';
    if (avg >= 40) return 'uneasy';
    if (avg >= 20) return 'distressed';
    return 'critical';
  }

  static getPartnerInfo(creatureId, currentUserId) {
    const creature = this.findById(creatureId);
    const partnerId = creature.player1_id === currentUserId
      ? creature.player2_id
      : creature.player1_id;

    const userStmt = db.prepare('SELECT id, username FROM users WHERE id = ?');
    const partner = userStmt.get(partnerId);

    const sessionStmt = db.prepare(
      'SELECT * FROM player_sessions WHERE user_id = ? AND creature_id = ?'
    );
    const session = sessionStmt.get(partnerId, creatureId);

    return { ...partner, session };
  }
}
