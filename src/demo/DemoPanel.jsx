// Not in Figma: floating, collapsible "Demo" panel for switching seeded states during a demo.
// On a task page it can also play a teammate changing comments (Figma "real time commenting
// updates"). Props: none. Reset demo clears saved views and data but keeps you signed in.
import { useState } from 'react';
import { Link, useMatch, useNavigate, useSearchParams } from 'react-router';
import { comments } from '../utils/commentStore.js';
import * as storage from '../utils/storage.js';
import { SEED_LABELS, SEED_STATES } from '../seed/index.js';
import { useStorageVersion } from '../utils/useStorage.js';
import './DemoPanel.css';

const TEAMMATE = [
  ['new', 'adds a comment'],
  ['edit', 'edits theirs'],
  ['delete', 'deletes theirs'],
  ['conflict', 'changes mine'],
];

export default function DemoPanel() {
  useStorageVersion();
  const navigate = useNavigate();
  const [state, setState] = useState(storage.currentState());

  const task = useMatch('/reviews/:id/tasks/:taskId')?.params;
  const [params] = useSearchParams();
  const [note, setNote] = useState('');

  const teammate = (kind) => {
    const ok = comments.simulate(task.id, task.taskId, params.get('conversation'), kind);
    setNote(ok ? 'Sent. Refresh the comments panel.' : 'Nothing here for a teammate to change.');
  };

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
        {task && (
          <div className="demo-panel__field" role="group" aria-label="Teammate activity">
            <span>A teammate…</span>
            <div className="demo-panel__row demo-panel__row--wrap">
              {TEAMMATE.map(([kind, label]) => (
                <button key={kind} type="button" onClick={() => teammate(kind)}>
                  {label}
                </button>
              ))}
            </div>
            <span className="demo-panel__hint" role="status">
              {note}
            </span>
          </div>
        )}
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
