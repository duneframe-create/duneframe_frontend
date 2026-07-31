import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Start homepage fetch before React tree mounts (cuts perceived wait)
window.__HOME_PREFETCH__ = fetch(`${API_BASE}/home`)
  .then((res) => (res.ok ? res.json() : Promise.reject(res)))
  .catch(() => null);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
