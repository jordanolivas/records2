import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  register: (email, password, username) =>
    api.post('/auth/register', { email, password, username }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
};

export const game = {
  getCreature: () => api.get('/game/creature'),
  pairWithPartner: (partnerId) => api.post('/game/creature/pair', { partnerId }),
  performAction: (actionType) => api.post('/game/creature/action', { actionType }),
  getAvailableUsers: () => api.get('/game/users/available'),
  updateCreatureName: (name) => api.post('/game/creature/name', { name }),
};

export default api;
