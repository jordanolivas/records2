import { useState, useEffect } from 'react';
import { game } from '../services/api';

export default function PairingScreen({ user, onCreatureCreated, onLogout }) {
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pairing, setPairing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAvailableUsers();
  }, []);

  const loadAvailableUsers = async () => {
    try {
      const response = await game.getAvailableUsers();
      setAvailableUsers(response.data.users);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handlePair = async () => {
    if (!selectedPartner) return;

    setPairing(true);
    setError('');

    try {
      await game.pairWithPartner(selectedPartner.id);
      onCreatureCreated();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create bond');
    } finally {
      setPairing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">
              Create Your Bond
            </h1>
            <p className="text-gray-600 mt-1">
              Welcome, {user.username}! Choose a partner to share a creature with.
            </p>
          </div>
          <button
            onClick={onLogout}
            className="text-gray-500 hover:text-gray-700"
          >
            Logout
          </button>
        </div>

        <div className="bg-purple-50 rounded-xl p-4 mb-6">
          <p className="text-sm text-purple-900">
            <strong>About Eternal Bonds:</strong> You'll share a single creature with your partner.
            Both of you are co-caretakers. Your actions directly affect each other's experience.
            Care for it together, and watch your bond grow stronger.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        ) : availableUsers.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">No available partners yet.</p>
            <p className="text-sm text-gray-500 mt-2">
              Invite someone to join and create an account!
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3 mb-6">
              {availableUsers.map((availableUser) => (
                <button
                  key={availableUser.id}
                  onClick={() => setSelectedPartner(availableUser)}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                    selectedPartner?.id === availableUser.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="font-semibold text-gray-900">
                    {availableUser.username}
                  </div>
                  <div className="text-sm text-gray-500">{availableUser.email}</div>
                </button>
              ))}
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <button
              onClick={handlePair}
              disabled={!selectedPartner || pairing}
              className="btn-primary w-full"
            >
              {pairing ? 'Creating Bond...' : 'Create Eternal Bond'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
