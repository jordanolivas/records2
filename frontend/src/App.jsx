import { useState, useEffect } from 'react';
import AuthScreen from './components/AuthScreen';
import PairingScreen from './components/PairingScreen';
import GameScreen from './components/GameScreen';
import { game } from './services/api';
import socketService from './services/socket';

function App() {
  const [user, setUser] = useState(null);
  const [hasCreature, setHasCreature] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      setUser(JSON.parse(userData));
      socketService.connect(token);
      checkCreature();
    } else {
      setLoading(false);
    }
  }, []);

  const checkCreature = async () => {
    try {
      const response = await game.getCreature();
      setHasCreature(response.data.hasCreature);
    } catch (error) {
      console.error('Failed to check creature:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    socketService.connect(token);
    checkCreature();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    socketService.disconnect();
    setUser(null);
    setHasCreature(false);
  };

  const handleCreatureCreated = () => {
    setHasCreature(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  if (!hasCreature) {
    return <PairingScreen user={user} onCreatureCreated={handleCreatureCreated} onLogout={handleLogout} />;
  }

  return <GameScreen user={user} onLogout={handleLogout} />;
}

export default App;
