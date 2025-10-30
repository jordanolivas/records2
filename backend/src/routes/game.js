import express from 'express';
import { Creature } from '../models/Creature.js';
import { CareAction } from '../models/CareAction.js';
import { GuardianEcho } from '../services/GuardianEcho.js';
import { User } from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get current creature state
router.get('/creature', (req, res) => {
  try {
    const creature = Creature.findByPlayerId(req.userId);

    if (!creature) {
      return res.json({ hasCreature: false });
    }

    // Update age
    Creature.updateAge(creature.id);

    // Get partner info
    const partner = Creature.getPartnerInfo(creature.id, req.userId);

    // Get echo effects
    const echo = GuardianEcho.processEchoEffects(creature.id);

    // Get care log
    const careLog = CareAction.getCareLog(creature.id, 10);

    // Get cooldowns
    const cooldowns = CareAction.getCooldownStatus(req.userId, creature.id);

    res.json({
      hasCreature: true,
      creature: Creature.findById(creature.id),
      partner,
      echo,
      careLog,
      cooldowns
    });
  } catch (error) {
    console.error('Get creature error:', error);
    res.status(500).json({ error: 'Failed to get creature' });
  }
});

// Create or join creature
router.post('/creature/pair', (req, res) => {
  try {
    const { partnerId } = req.body;

    if (!partnerId) {
      return res.status(400).json({ error: 'Partner ID required' });
    }

    const partner = User.findById(partnerId);
    if (!partner) {
      return res.status(400).json({ error: 'Partner not found' });
    }

    // Check if either player already has a creature
    const existingCreature = Creature.findByPlayerId(req.userId);
    if (existingCreature) {
      return res.status(400).json({ error: 'You already have a creature bond' });
    }

    const partnerCreature = Creature.findByPlayerId(partnerId);
    if (partnerCreature) {
      return res.status(400).json({ error: 'Partner already has a creature bond' });
    }

    const creatureId = Creature.create(req.userId, partnerId);
    const creature = Creature.findById(creatureId);

    res.json({
      success: true,
      creature
    });
  } catch (error) {
    console.error('Pairing error:', error);
    res.status(500).json({ error: 'Failed to create bond' });
  }
});

// Perform care action
router.post('/creature/action', (req, res) => {
  try {
    const { actionType } = req.body;

    if (!actionType) {
      return res.status(400).json({ error: 'Action type required' });
    }

    const creature = Creature.findByPlayerId(req.userId);
    if (!creature) {
      return res.status(404).json({ error: 'No creature found' });
    }

    const result = CareAction.performAction(req.userId, creature.id, actionType);

    // Apply echo effects
    const echo = GuardianEcho.processEchoEffects(creature.id);

    // Update consistency
    GuardianEcho.updateConsistency(req.userId, creature.id);

    // Get updated care log
    const careLog = CareAction.getCareLog(creature.id, 10);

    // Get updated cooldowns
    const cooldowns = CareAction.getCooldownStatus(req.userId, creature.id);

    // Get partner info
    const partner = Creature.getPartnerInfo(creature.id, req.userId);

    res.json({
      success: true,
      ...result,
      echo,
      careLog,
      cooldowns,
      partner
    });
  } catch (error) {
    console.error('Action error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get available partners (users without creatures)
router.get('/users/available', (req, res) => {
  try {
    const allUsers = User.getAllUsers();

    // Filter out users who already have creatures
    const availableUsers = allUsers.filter(user => {
      if (user.id === req.userId) return false;
      const creature = Creature.findByPlayerId(user.id);
      return !creature;
    });

    res.json({ users: availableUsers });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Update creature name
router.post('/creature/name', (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.length < 1 || name.length > 50) {
      return res.status(400).json({ error: 'Invalid name' });
    }

    const creature = Creature.findByPlayerId(req.userId);
    if (!creature) {
      return res.status(404).json({ error: 'No creature found' });
    }

    Creature.updateStats(creature.id, { name });

    res.json({
      success: true,
      creature: Creature.findById(creature.id)
    });
  } catch (error) {
    console.error('Name update error:', error);
    res.status(500).json({ error: 'Failed to update name' });
  }
});

export default router;
