import { useState, useEffect, useCallback } from 'react';
import { game } from '../services/api';
import socketService from '../services/socket';
import CreatureDisplay from './CreatureDisplay';
import CareActions from './CareActions';
import PartnerStatus from './PartnerStatus';
import CareLog from './CareLog';

export default function GameScreen({ user, onLogout }) {
  const [creature, setCreature] = useState(null);
  const [partner, setPartner] = useState(null);
  const [echo, setEcho] = useState(null);
  const [careLog, setCareLog] = useState([]);
  const [cooldowns, setCooldowns] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionFeedback, setActionFeedback] = useState(null);

  const loadCreatureData = useCallback(async () => {
    try {
      const response = await game.getCreature();
      if (response.data.hasCreature) {
        setCreature(response.data.creature);
        setPartner(response.data.partner);
        setEcho(response.data.echo);
        setCareLog(response.data.careLog);
        setCooldowns(response.data.cooldowns);

        // Subscribe to real-time updates
        socketService.subscribeToCreature(response.data.creature.id);
      }
    } catch (error) {
      console.error('Failed to load creature:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCreatureData();

    // Listen for real-time updates from partner
    socketService.onCreatureUpdate((data) => {
      console.log('Creature updated by partner:', data);
      if (data.creature) {
        setCreature(data.creature);
      }
      if (data.careLog) {
        setCareLog(data.careLog);
      }
      if (data.echo) {
        setEcho(data.echo);
      }

      // Show notification if partner performed action
      if (data.action && data.action.userId !== user.id) {
        setActionFeedback({
          type: 'partner',
          action: data.action.actionType,
          username: partner?.username
        });
        setTimeout(() => setActionFeedback(null), 3000);
      }
    });

    return () => {
      socketService.disconnect();
    };
  }, [loadCreatureData, user.id, partner?.username]);

  const handleAction = async (actionType) => {
    try {
      const response = await game.performAction(actionType);

      if (response.data.success) {
        setCreature(response.data.creature);
        setCareLog(response.data.careLog);
        setCooldowns(response.data.cooldowns);
        setEcho(response.data.echo);

        // Show feedback
        setActionFeedback({
          type: 'self',
          action: actionType,
          changes: response.data.changes
        });

        setTimeout(() => setActionFeedback(null), 2000);

        // Notify partner via socket
        socketService.notifyCareAction(
          creature.id,
          user.id,
          actionType,
          response.data
        );
      }
    } catch (error) {
      console.error('Action failed:', error);
      setActionFeedback({
        type: 'error',
        message: error.response?.data?.error || 'Action failed'
      });
      setTimeout(() => setActionFeedback(null), 2000);
    }
  };

  const handleNameUpdate = async (newName) => {
    try {
      const response = await game.updateCreatureName(newName);
      if (response.data.success) {
        setCreature(response.data.creature);
      }
    } catch (error) {
      console.error('Failed to update name:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your bond...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {creature?.name || 'Your Bond'}
            </h1>
            <p className="text-white/80 text-sm">
              Shared with {partner?.username}
            </p>
          </div>
          <button
            onClick={onLogout}
            className="text-white/80 hover:text-white text-sm"
          >
            Logout
          </button>
        </div>

        {/* Action Feedback */}
        {actionFeedback && (
          <div className={`card mb-4 ${
            actionFeedback.type === 'error' ? 'bg-red-100' :
            actionFeedback.type === 'partner' ? 'bg-blue-100' :
            'bg-green-100'
          }`}>
            <p className="text-center font-medium">
              {actionFeedback.type === 'error' && actionFeedback.message}
              {actionFeedback.type === 'self' && `You ${actionFeedback.action}! Your care strengthens the bond.`}
              {actionFeedback.type === 'partner' && `${actionFeedback.username} just cared for your bond!`}
            </p>
          </div>
        )}

        {/* Main Content */}
        <div className="space-y-4">
          <CreatureDisplay
            creature={creature}
            onNameUpdate={handleNameUpdate}
          />

          <PartnerStatus
            partner={partner}
            echo={echo}
          />

          <CareActions
            cooldowns={cooldowns}
            onAction={handleAction}
          />

          <CareLog
            log={careLog}
            currentUserId={user.id}
          />
        </div>
      </div>
    </div>
  );
}
