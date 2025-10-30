import db from '../database/schema.js';
import { Creature } from '../models/Creature.js';

export class GuardianEcho {
  static processEchoEffects(creatureId) {
    const now = Math.floor(Date.now() / 1000);
    const creature = Creature.findById(creatureId);

    // Get both player sessions
    const sessionsStmt = db.prepare(
      'SELECT * FROM player_sessions WHERE creature_id = ?'
    );
    const sessions = sessionsStmt.all(creatureId);

    let totalEchoBonus = 0;
    let activeEchoes = [];

    for (const session of sessions) {
      const hoursSinceActive = (now - session.last_activity) / 3600;

      // Echo is active if player was active in last 48 hours
      if (hoursSinceActive < 48 && session.echo_active) {
        const echoBonus = Math.floor(session.echo_strength / 2);
        totalEchoBonus += echoBonus;

        const userStmt = db.prepare('SELECT username FROM users WHERE id = ?');
        const user = userStmt.get(session.user_id);

        activeEchoes.push({
          username: user.username,
          strength: echoBonus,
          hoursAgo: Math.floor(hoursSinceActive)
        });
      }
    }

    return {
      totalBonus: totalEchoBonus,
      activeEchoes
    };
  }

  static applyDecay(creatureId) {
    const now = Math.floor(Date.now() / 1000);
    const creature = Creature.findById(creatureId);

    // Get both player sessions
    const sessionsStmt = db.prepare(
      'SELECT * FROM player_sessions WHERE creature_id = ?'
    );
    const sessions = sessionsStmt.all(creatureId);

    // Check if both players are inactive
    const inactivePlayers = sessions.filter(s => {
      const hoursSinceActive = (now - s.last_activity) / 3600;
      return hoursSinceActive > 48;
    });

    let decayAmount = 0;

    if (inactivePlayers.length === 2) {
      // Both players inactive - significant decay
      decayAmount = 5;
    } else if (inactivePlayers.length === 1) {
      // One player inactive - reduced decay thanks to echo
      const echo = this.processEchoEffects(creatureId);
      decayAmount = Math.max(0, 2 - echo.totalBonus);
    }

    if (decayAmount > 0) {
      Creature.updateStats(creatureId, {
        health: Math.max(0, creature.health - decayAmount),
        happiness: Math.max(0, creature.happiness - decayAmount)
      });
    }

    return {
      decayApplied: decayAmount,
      reason: inactivePlayers.length === 2
        ? 'Both players inactive'
        : inactivePlayers.length === 1
        ? 'One player inactive (echo reduced decay)'
        : 'No decay (players active)'
    };
  }

  static updateConsistency(userId, creatureId) {
    const now = Math.floor(Date.now() / 1000);
    const sessionStmt = db.prepare(
      'SELECT * FROM player_sessions WHERE user_id = ? AND creature_id = ?'
    );
    const session = sessionStmt.get(userId, creatureId);

    const hoursSinceLastActivity = (now - session.last_activity) / 3600;

    // If player checked in within 24-48 hours, increase consistency
    if (hoursSinceLastActivity >= 20 && hoursSinceLastActivity <= 48) {
      const newConsistency = Math.min(30, session.consistency_days + 1);
      const updateStmt = db.prepare(
        'UPDATE player_sessions SET consistency_days = ? WHERE user_id = ? AND creature_id = ?'
      );
      updateStmt.run(newConsistency, userId, creatureId);
    } else if (hoursSinceLastActivity > 72) {
      // Reset consistency if too long
      const updateStmt = db.prepare(
        'UPDATE player_sessions SET consistency_days = 0 WHERE user_id = ? AND creature_id = ?'
      );
      updateStmt.run(userId, creatureId);
    }
  }
}
