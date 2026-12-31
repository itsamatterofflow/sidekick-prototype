import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/tokens.css';
import './styles/base.css';
import App from './App.jsx';
import * as storage from './utils/storage.js';

// Dev-only hook for QA scripts: window.__app.seed('default' | 'blank' | 'empty') seeds and signs in,
// window.__app.reset() clears everything (signed out), window.__app.signOut().
if (import.meta.env.DEV) {
  window.__app = {
    seed: (state) => {
      storage.seed(state);
      storage.session.start();
    },
    reset: storage.reset,
    signOut: storage.session.signOut,
    storage,
  };
}

// `?demo=default` opens any page already signed in. The portfolio site uses it.
if (storage.startDemo(new URLSearchParams(window.location.search).get('demo'))) {
  window.history.replaceState(null, '', window.location.pathname);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
