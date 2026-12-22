// Not in Figma: floating, collapsible "Demo" panel for switching seeded states during a demo.
// Props: none. Reset demo clears saved views and data but keeps you signed in.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import * as storage from '../utils/storage.js';
import { SEED_LABELS, SEED_STATES } from '../seed/index.js';
import { useStorageVersion } from '../utils/useStorage.js';
import './DemoPanel.css';

export default function DemoPanel() {
  useStorageVersion();
  const navigate = useNavigate();
  const [state, setState] = useState(storage.currentState());

  const apply = () => {
    storage.seed(state);
    navigate('/');
  };
  const reset = () => {
    const signedIn = Boolean(storage.session.get());
    storage.reset();
    if (signedIn) storage.session.start();
    setState('default');
    navigate('/');
  };

  return (
    <details className="demo-panel">
      <summary className="demo-panel__summary">Demo</summary>
      <div className="demo-panel__body">
        <label className="demo-panel__field">
          <span>Data state</span>
          <select value={state} onChange={(e) => setState(e.target.value)}>
            {SEED_STATES.map((s) => (
              <option key={s} value={s}>
                {SEED_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <div className="demo-panel__row">
          <button type="button" onClick={apply}>
            Load state
          </button>
          <button type="button" onClick={reset}>
            Reset demo
          </button>
        </div>
        <p className="demo-panel__hint">
          Sign in: {storage.DEMO_LOGIN.username} / {storage.DEMO_LOGIN.password}
        </p>
        <nav aria-label="Demo shortcuts" className="demo-panel__links">
          <Link to="/">Home</Link>
          <Link to="/reviews">All Reviews</Link>
          {storage.session.get() ? (
            <button
              type="button"
              className="demo-panel__link-button"
              onClick={() => {
                storage.session.signOut();
                navigate('/signin');
              }}
            >
              Sign out
            </button>
          ) : (
            <Link to="/signin">Sign in</Link>
          )}
          <Link to="/design-system">Design system</Link>
        </nav>
      </div>
    </details>
  );
}
