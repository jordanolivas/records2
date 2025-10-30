const ACTION_LABELS = {
  feed: 'Fed',
  play: 'Played with',
  groom: 'Groomed',
  rest: 'Rested with'
};

function timeAgo(timestamp) {
  const now = Math.floor(Date.now() / 1000);
  const seconds = now - timestamp;

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function CareLog({ log, currentUserId }) {
  if (!log || log.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-bold text-gray-800 mb-3">Recent Care</h3>
        <p className="text-gray-500 text-center py-4">
          No actions yet. Be the first to care for your bond!
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-bold text-gray-800 mb-3">Recent Care</h3>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {log.map((entry) => {
          const isYou = entry.user_id === currentUserId;
          const changes = [];

          if (entry.health_change > 0) changes.push(`+${entry.health_change} health`);
          if (entry.happiness_change > 0) changes.push(`+${entry.happiness_change} happiness`);
          if (entry.trust_change > 0) changes.push(`+${entry.trust_change} trust`);

          return (
            <div
              key={entry.id}
              className={`p-3 rounded-lg ${
                isYou ? 'bg-green-50 border-l-4 border-green-500' : 'bg-blue-50 border-l-4 border-blue-500'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-800">
                    {isYou ? 'You' : entry.username} {ACTION_LABELS[entry.action_type]} your bond
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {changes.join(', ')}
                  </p>
                </div>
                <span className="text-xs text-gray-500">
                  {timeAgo(entry.timestamp)}
                </span>
              </div>
              {!isYou && (
                <p className="text-xs text-gray-600 mt-2 italic">
                  Their care strengthened your bond ✨
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
