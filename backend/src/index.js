import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase } from './database/schema.js';
import authRoutes from './routes/auth.js';
import gameRoutes from './routes/game.js';
import { verifyToken } from './middleware/auth.js';
import { Creature } from './models/Creature.js';
import { GuardianEcho } from './services/GuardianEcho.js';
import db from './database/schema.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Socket.io for real-time updates
const connectedUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Authenticate socket connection
  socket.on('authenticate', (token) => {
    const decoded = verifyToken(token);
    if (decoded) {
      socket.userId = decoded.userId;
      connectedUsers.set(decoded.userId, socket.id);
      socket.emit('authenticated', { userId: decoded.userId });
      console.log(`User ${decoded.userId} authenticated on socket ${socket.id}`);
    } else {
      socket.emit('auth_error', { error: 'Invalid token' });
    }
  });

  // Subscribe to creature updates
  socket.on('subscribe_creature', (creatureId) => {
    socket.join(`creature_${creatureId}`);
    console.log(`Socket ${socket.id} subscribed to creature ${creatureId}`);
  });

  // Handle care actions (broadcast to partner)
  socket.on('care_action_performed', ({ creatureId, userId, actionType, result }) => {
    // Broadcast to all users watching this creature
    socket.to(`creature_${creatureId}`).emit('creature_updated', {
      creature: result.creature,
      action: {
        userId,
        actionType,
        timestamp: Date.now()
      },
      careLog: result.careLog,
      echo: result.echo
    });
  });

  socket.on('disconnect', () => {
    if (socket.userId) {
      connectedUsers.delete(socket.userId);
      console.log(`User ${socket.userId} disconnected`);
    }
  });
});

// Background jobs for time-based mechanics
function runBackgroundJobs() {
  console.log('Running background jobs...');

  // Get all creatures
  const stmt = db.prepare('SELECT id FROM creatures');
  const creatures = stmt.all();

  for (const creature of creatures) {
    try {
      // Apply decay
      const decay = GuardianEcho.applyDecay(creature.id);

      // Update age
      Creature.updateAge(creature.id);

      // If decay was significant, notify connected players
      if (decay.decayApplied > 0) {
        const updatedCreature = Creature.findById(creature.id);
        io.to(`creature_${creature.id}`).emit('creature_updated', {
          creature: updatedCreature,
          decay: decay
        });
      }
    } catch (error) {
      console.error(`Error processing creature ${creature.id}:`, error);
    }
  }
}

// Run background jobs every hour
setInterval(runBackgroundJobs, 60 * 60 * 1000);

// Run immediately on startup
setTimeout(runBackgroundJobs, 5000);

httpServer.listen(PORT, () => {
  console.log(`🎮 Eternal Bonds server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});

export { io, connectedUsers };
