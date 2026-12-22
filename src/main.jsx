import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/tokens.css';
import './styles/base.css';
import App from './App.jsx';
import * as storage from './utils/storage.js';

// Dev-only hook for QA scripts: window.__app.seed('default' | 'empty'), window.__app.reset().
if (import.meta.env.DEV) {
  window.__app = { seed: storage.seed, reset: storage.reset, storage };
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
