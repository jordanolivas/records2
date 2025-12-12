'use client';

import { CookLog } from '@/types';
import { formatDate } from '@/lib/calculations';

interface LogHistoryProps {
  logs: CookLog[];
  currentLogId: string | null;
  onSelectLog: (log: CookLog) => void;
  onDeleteLog: (id: string) => void;
  onNewLog: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function LogHistory({
  logs,
  currentLogId,
  onSelectLog,
  onDeleteLog,
  onNewLog,
  isOpen,
  onClose,
}: LogHistoryProps) {
  if (!isOpen) return null;

  const statusColors: Record<CookLog['status'], string> = {
    planning: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    archived: 'bg-gray-100 text-gray-800',
  };

  const getProgressPercent = (log: CookLog) => {
    const completedCount = Object.values(log.completedSteps).filter(Boolean).length;
    const totalSteps = 29; // Total steps in the recipe
    return Math.round((completedCount / totalSteps) * 100);
  };

  return (
    <div className="fixed left-0 top-0 h-full w-80 bg-white shadow-2xl border-r border-gray-200 flex flex-col z-50">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg">Cook History</h3>
          <p className="text-sm opacity-80">{logs.length} session{logs.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-green-700 rounded-full transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* New Session Button */}
      <div className="p-4 border-b border-gray-200">
        <button
          onClick={onNewLog}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Cook Session
        </button>
      </div>

      {/* Log List */}
      <div className="flex-1 overflow-y-auto">
        {logs.length === 0 ? (
          <div className="text-center text-gray-500 mt-8 px-4">
            <p>No cook sessions yet.</p>
            <p className="text-sm mt-2">Start a new session to begin logging!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {logs.map(log => (
              <div
                key={log.id}
                className={`p-4 cursor-pointer transition-colors ${
                  currentLogId === log.id
                    ? 'bg-green-50 border-l-4 border-green-600'
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => onSelectLog(log)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-gray-900">
                      {log.pizzaCount} Pizza{log.pizzaCount !== 1 ? 's' : ''}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(new Date(log.serveDate + 'T' + log.serveTime))}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColors[log.status]}`}>
                    {log.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mb-2">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progress</span>
                    <span>{getProgressPercent(log)}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 transition-all"
                      style={{ width: `${getProgressPercent(log)}%` }}
                    />
                  </div>
                </div>

                {/* Notes count */}
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>{log.notes.length} note{log.notes.length !== 1 ? 's' : ''}</span>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      if (confirm('Delete this cook session?')) {
                        onDeleteLog(log.id);
                      }
                    }}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* AI Summary preview */}
                {log.aiSummary && (
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2 italic">
                    {log.aiSummary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
