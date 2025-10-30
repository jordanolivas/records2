import { useState } from 'react';

const MOOD_EMOJIS = {
  joyful: '😊',
  content: '😌',
  neutral: '😐',
  uneasy: '😟',
  distressed: '😰',
  critical: '😢'
};

const STAGE_EMOJIS = {
  egg: '🥚',
  youth: '🐣',
  adult: '🐦',
  synchronized: '✨🐦✨'
};

export default function CreatureDisplay({ creature, onNameUpdate }) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(creature?.name || '');

  const handleNameSave = () => {
    if (newName.trim() && newName !== creature.name) {
      onNameUpdate(newName.trim());
    }
    setIsEditingName(false);
  };

  const getHealthColor = (value) => {
    if (value >= 80) return 'bg-green-500';
    if (value >= 60) return 'bg-yellow-400';
    if (value >= 40) return 'bg-orange-400';
    return 'bg-red-500';
  };

  const getHappinessColor = (value) => {
    if (value >= 80) return 'bg-pink-500';
    if (value >= 60) return 'bg-purple-400';
    if (value >= 40) return 'bg-indigo-400';
    return 'bg-gray-400';
  };

  const getTrustColor = (value) => {
    if (value >= 80) return 'bg-blue-500';
    if (value >= 60) return 'bg-cyan-400';
    if (value >= 40) return 'bg-teal-400';
    return 'bg-slate-400';
  };

  if (!creature) return null;

  return (
    <div className="card">
      {/* Creature Visual */}
      <div className="text-center mb-6">
        <div className="text-8xl mb-4 animate-bounce">
          {MOOD_EMOJIS[creature.mood] || '😐'}
        </div>
        <div className="text-4xl mb-2">
          {STAGE_EMOJIS[creature.stage] || '🥚'}
        </div>

        {/* Name */}
        {isEditingName ? (
          <div className="flex gap-2 justify-center items-center mt-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="px-3 py-1 border-2 border-purple-300 rounded-lg text-center"
              maxLength={50}
              autoFocus
            />
            <button
              onClick={handleNameSave}
              className="px-3 py-1 bg-purple-500 text-white rounded-lg text-sm"
            >
              Save
            </button>
          </div>
        ) : (
          <h2
            onClick={() => setIsEditingName(true)}
            className="text-2xl font-bold text-gray-800 cursor-pointer hover:text-purple-600"
          >
            {creature.name}
          </h2>
        )}

        <p className="text-sm text-gray-500 mt-1">
          {creature.age_days === 0 ? 'Born today' : `${creature.age_days} days old`} • {creature.stage}
        </p>
      </div>

      {/* Stats */}
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">Health</span>
            <span className="text-gray-600">{creature.health}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`stat-bar ${getHealthColor(creature.health)}`}
              style={{ width: `${creature.health}%` }}
            ></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">Happiness</span>
            <span className="text-gray-600">{creature.happiness}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`stat-bar ${getHappinessColor(creature.happiness)}`}
              style={{ width: `${creature.happiness}%` }}
            ></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">Trust</span>
            <span className="text-gray-600">{creature.trust}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`stat-bar ${getTrustColor(creature.trust)}`}
              style={{ width: `${creature.trust}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
