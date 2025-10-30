import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL);

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.socket.emit('authenticate', token);
    });

    this.socket.on('authenticated', (data) => {
      console.log('Socket authenticated:', data);
    });

    this.socket.on('auth_error', (error) => {
      console.error('Socket auth error:', error);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });
  }

  subscribeToCreature(creatureId) {
    if (this.socket) {
      this.socket.emit('subscribe_creature', creatureId);
    }
  }

  onCreatureUpdate(callback) {
    if (this.socket) {
      this.socket.on('creature_updated', callback);
      this.listeners.set('creature_updated', callback);
    }
  }

  notifyCareAction(creatureId, userId, actionType, result) {
    if (this.socket) {
      this.socket.emit('care_action_performed', {
        creatureId,
        userId,
        actionType,
        result
      });
    }
  }

  disconnect() {
    if (this.socket) {
      this.listeners.forEach((callback, event) => {
        this.socket.off(event, callback);
      });
      this.listeners.clear();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export default new SocketService();
