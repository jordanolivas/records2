function timeAgo(timestamp) {
  const now = Math.floor(Date.now() / 1000);
  const seconds = now - timestamp;

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function PartnerStatus({ partner, echo }) {
  if (!partner) return null;

  return (
    <div className="card bg-gradient-to-r from-blue-50 to-purple-50">
      <h3 className="text-lg font-bold text-gray-800 mb-3">Partner Status</h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-800">{partner.username}</p>
            <p className="text-sm text-gray-600">
              Last active: {timeAgo(partner.session?.last_activity || 0)}
            </p>
          </div>
          {partner.session?.echo_active ? (
            <div className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
              💫 Echo Active
            </div>
          ) : null}
        </div>

        {echo && echo.activeEchoes && echo.activeEchoes.length > 0 && (
          <div className="bg-white/60 rounded-lg p-3">
            <p className="text-sm font-medium text-gray-700 mb-2">Guardian Echoes:</p>
            {echo.activeEchoes.map((e, idx) => (
              <div key={idx} className="text-sm text-gray-600">
                ✨ {e.username}'s care is protecting your bond (+{e.strength} daily)
              </div>
            ))}
          </div>
        )}

        {partner.session?.consistency_days > 0 && (
          <div className="bg-white/60 rounded-lg p-3">
            <p className="text-sm text-gray-600">
              🔥 <strong>{partner.session.consistency_days} day streak</strong> - Their consistency makes the echo stronger!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
