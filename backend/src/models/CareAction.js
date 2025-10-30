import db from '../database/schema.js';
import { Creature } from './Creature.js';

const ACTION_CONFIGS = {
  feed: {
    healthChange: 10,
    happinessChange: 0,
    trustChange: 2,
    cooldown: 4 * 3600, // 4 hours
    label: 'Fed'
  },
  play: {
    healthChange: 0,
    happinessChange: 15,
    trustChange: 3,
    cooldown: 6 * 3600, // 6 hours
    label: 'Played'
  },
  groom: {
    healthChange: 5,
    happinessChange: 5,
    trustChange: 5,
    cooldown: 8 * 3600, // 8 hours
    label: 'Groomed'
  },
  rest: {
    healthChange: 3,
    happinessChange: 3,
    trustChange: 1,
    cooldown: 12 * 3600, // 12 hours
    label: 'Rested with'
  }
};

export class CareAction {
  static getConfig(actionType) {
    return ACTION_CONFIGS[actionType];
  }

  static canPerformAction(userId, creatureId, actionType) {
    const now = Math.floor(Date.now() / 1000);
    const stmt = db.prepare(
      'SELECT available_at FROM action_cooldowns WHERE user_id = ? AND creature_id = ? AND action_type = ?'
    );
    const cooldown = stmt.get(userId, creatureId, actionType);

    if (!cooldown) return true;
    return now >= cooldown.available_at;
  }

  static getCooldownStatus(userId, creatureId) {
    const now = Math.floor(Date.now() / 1000);
    const stmt = db.prepare(
      'SELECT action_type, available_at FROM action_cooldowns WHERE user_id = ? AND creature_id = ?'
    );
    const cooldowns = stmt.all(userId, creatureId);

    const status = {};
    for (const action of Object.keys(ACTION_CONFIGS)) {
      const cooldown = cooldowns.find(c => c.action_type === action);
      if (!cooldown || now >= cooldown.available_at) {
        status[action] = { ready: true, secondsRemaining: 0 };
      } else {
        status[action] = {
          ready: false,
          secondsRemaining: cooldown.available_at - now
        };
      }
    }
    return status;
  }

  static performAction(userId, creatureId, actionType) {
    if (!ACTION_CONFIGS[actionType]) {
      throw new Error('Invalid action type');
    }

    if (!this.canPerformAction(userId, creatureId, actionType)) {
      throw new Error('Action on cooldown');
    }

    const config = ACTION_CONFIGS[actionType];
    const creature = Creature.findById(creatureId);

    // Calculate new stats
    const newHealth = Math.max(0, Math.min(100, creature.health + config.healthChange));
    const newHappiness = Math.max(0, Math.min(100, creature.happiness + config.happinessChange));
    const newTrust = Math.max(0, Math.min(100, creature.trust + config.trustChange));

    // Update creature stats
    Creature.updateStats(creatureId, {
      health: newHealth,
      happiness: newHappiness,
      trust: newTrust,
      mood: Creature.getMood(newHealth, newHappiness),
      stage: Creature.getStage(newTrust)
    });

    // Log the action
    const logStmt = db.prepare(
      'INSERT INTO care_actions (creature_id, user_id, action_type, health_change, happiness_change, trust_change) VALUES (?, ?, ?, ?, ?, ?)'
    );
    logStmt.run(
      creatureId,
      userId,
      actionType,
      config.healthChange,
      config.happinessChange,
      config.trustChange
    );

    // Set cooldown
    const now = Math.floor(Date.now() / 1000);
    const availableAt = now + config.cooldown;
    const cooldownStmt = db.prepare(
      'INSERT OR REPLACE INTO action_cooldowns (user_id, creature_id, action_type, available_at) VALUES (?, ?, ?, ?)'
    );
    cooldownStmt.run(userId, creatureId, actionType, availableAt);

    // Update player session
    this.updatePlayerSession(userId, creatureId);

    return {
      success: true,
      creature: Creature.findById(creatureId),
      changes: {
        health: config.healthChange,
        happiness: config.happinessChange,
        trust: config.trustChange
      }
    };
  }

  static updatePlayerSession(userId, creatureId) {
    const now = Math.floor(Date.now() / 1000);

    // Get recent actions in last session
    const actionsStmt = db.prepare(
      'SELECT COUNT(DISTINCT action_type) as action_count FROM care_actions WHERE user_id = ? AND creature_id = ? AND timestamp > ?'
    );
    const lastSession = now - 86400; // Last 24 hours
    const result = actionsStmt.get(userId, creatureId, lastSession);

    const careQuality = Math.min(3, result.action_count || 0);

    // Calculate echo strength based on quality and consistency
    const sessionStmt = db.prepare(
      'SELECT consistency_days FROM player_sessions WHERE user_id = ? AND creature_id = ?'
    );
    const session = sessionStmt.get(userId, creatureId);
    const echoStrength = careQuality + Math.min(5, Math.floor((session?.consistency_days || 0) / 3));

    const updateStmt = db.prepare(
      'UPDATE player_sessions SET last_care_quality = ?, last_activity = ?, echo_active = 1, echo_strength = ? WHERE user_id = ? AND creature_id = ?'
    );
    updateStmt.run(careQuality, now, echoStrength, userId, creatureId);
  }

  static getCareLog(creatureId, limit = 10) {
    const stmt = db.prepare(`
      SELECT ca.*, u.username, u.id as user_id
      FROM care_actions ca
      JOIN users u ON ca.user_id = u.id
      WHERE ca.creature_id = ?
      ORDER BY ca.timestamp DESC
      LIMIT ?
    `);
    return stmt.all(creatureId, limit);
  }

  static getRecentActions(userId, creatureId, hours = 24) {
    const since = Math.floor(Date.now() / 1000) - (hours * 3600);
    const stmt = db.prepare(
      'SELECT action_type, timestamp FROM care_actions WHERE user_id = ? AND creature_id = ? AND timestamp > ? ORDER BY timestamp DESC'
    );
    return stmt.all(userId, creatureId, since);
  }
}
