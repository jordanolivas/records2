const ACTION_INFO = {
  feed: {
    icon: '🍎',
    label: 'Feed',
    description: 'Health +10, Trust +2',
    color: 'from-green-500 to-emerald-600'
  },
  play: {
    icon: '🎮',
    label: 'Play',
    description: 'Happiness +15, Trust +3',
    color: 'from-pink-500 to-rose-600'
  },
  groom: {
    icon: '✨',
    label: 'Groom',
    description: 'Health +5, Happy +5, Trust +5',
    color: 'from-purple-500 to-indigo-600'
  },
  rest: {
    icon: '😴',
    label: 'Rest',
    description: 'Slow recovery, Trust +1',
    color: 'from-blue-500 to-cyan-600'
  }
};

function formatTime(seconds) {
  if (seconds <= 0) return 'Ready!';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export default function CareActions({ cooldowns, onAction }) {
  return (
    <div className="card">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Care Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(ACTION_INFO).map(([actionType, info]) => {
          const cooldown = cooldowns[actionType];
          const isReady = cooldown?.ready !== false;

          return (
            <button
              key={actionType}
              onClick={() => isReady && onAction(actionType)}
              disabled={!isReady}
              className={`p-4 rounded-xl shadow-lg transform transition-all duration-200 ${
                isReady
                  ? `bg-gradient-to-r ${info.color} text-white hover:-translate-y-1 hover:shadow-xl active:scale-95`
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              <div className="text-4xl mb-2">{info.icon}</div>
              <div className="font-bold">{info.label}</div>
              <div className="text-xs mt-1 opacity-90">
                {isReady ? info.description : formatTime(cooldown.secondsRemaining)}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-purple-50 rounded-lg">
        <p className="text-xs text-purple-900">
          💡 <strong>Tip:</strong> Each action has a cooldown. Check in daily for best results!
          Your consistent care creates a Guardian Echo that protects your bond when you're away.
        </p>
      </div>
    </div>
  );
}
