# Eternal Bonds

A creature-connection game where one creature exists as a shared bond between two real players.

## Core Concept

Instead of owning creatures, players are co-caretakers of a single shared creature. Your care directly affects your partner's experience. The creature is a living bridge between two humans.

## Features

### Shared Creature Mechanics
- **Health, Happiness & Trust**: Visible stats affecting both players
- **Evolution Stages**: Egg → Youth → Adult → Synchronized (based on trust level)
- **Dynamic Moods**: Creature's appearance changes based on care quality
- **Real-time Sync**: See partner's actions within 30 seconds

### Care System
- **Feed**: Increases health +10, builds trust +2 (4hr cooldown)
- **Play**: Increases happiness +15, builds trust +3 (6hr cooldown)
- **Groom**: Balanced boost, high trust +5 (8hr cooldown)
- **Rest**: Slow recovery for patient care (12hr cooldown)

### Guardian Echo System
When you log off, your "presence" remains based on:
- Quality of your last session
- Your consistency streak
- Provides passive protection while you're away
- Partner can see your echo effect actively helping

### Connection Features
- **Care Log**: See every action your partner takes
- **Impact Visibility**: "Your partner's care improved [Creature]"
- **Asynchronous-friendly**: Works if players never online simultaneously
- **Decay System**: Neglect affects both players, but one active player reduces damage

## Tech Stack

### Backend
- **Node.js + Express**: REST API
- **Socket.io**: Real-time WebSocket updates
- **SQLite (better-sqlite3)**: Lightweight persistent storage
- **JWT**: Secure authentication

### Frontend
- **React + Vite**: Fast, modern UI
- **Tailwind CSS**: Beautiful, responsive design
- **Socket.io-client**: Real-time synchronization

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   cd backend && npm install && cd ..
   cd frontend && npm install && cd ..
   ```

2. **Configure backend environment:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env if needed (defaults work for local development)
   cd ..
   ```

### Running the Application

**Option 1: Run both servers concurrently (recommended):**
```bash
npm run dev
```

**Option 2: Run separately:**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## How to Play

### First Time Setup

1. **Create Two Accounts**
   - Open the app in two browser windows/devices
   - Register two different users

2. **Pair Together**
   - Each player will see available partners
   - One player selects the other and creates the bond
   - Now you share a creature!

3. **Start Caring**
   - Each player can Feed, Play, Groom, or Rest
   - Actions have cooldowns to encourage daily check-ins
   - Your partner sees updates in real-time

### Daily Engagement (5 minutes)

1. Check your creature's stats
2. Perform 2-3 care actions
3. Check what your partner did
4. Watch your Guardian Echo activate when offline

### Building Trust

- **0-20 Trust (Egg)**: Basic care only
- **21-50 Trust (Youth)**: Creature shows more personality
- **51-80 Trust (Adult)**: Full features unlocked
- **81-100 Trust (Synchronized)**: Special bond achieved

## Game Design Philosophy

✅ **Do:**
- Create genuine care responsibility
- Make neglect affect both players (teaching interdependence)
- Reward patience and consistency
- Show how your actions affect your partner

❌ **Don't:**
- Make it grindy or punishing
- Require constant attention
- Create FOMO mechanics
- Hide partner's actions

## Project Structure
```
eternal-bonds/
├── backend/
│   ├── src/
│   │   ├── database/       # SQLite schema
│   │   ├── models/         # User, Creature, CareAction
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Guardian Echo logic
│   │   ├── middleware/     # Auth
│   │   └── index.js        # Main server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React UI components
│   │   ├── services/       # API & Socket clients
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── package.json            # Root workspace
```

## Testing Checklist

- [ ] Two users can register
- [ ] Users can pair and create creature
- [ ] Feed action increases health and trust
- [ ] Play action increases happiness and trust
- [ ] Actions show real-time updates to partner
- [ ] Cooldowns work correctly
- [ ] Guardian Echo system activates
- [ ] Mobile responsive

## The North Star

> "Does this deepen the bond between these two humans?"
> If no, cut it.

After 3 days of play, players should genuinely care about not letting each other down.

## License

MIT

---

Built with 💜 for creating genuine human connections through shared responsibility.