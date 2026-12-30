// Searchable pickers in the comment frames: Resolver (latest version, 8894:783591: people on
// top, chosen people with a check below the line, Close) and Relate a comment (5386:1213956).
import { useId, useState } from 'react';
import Avatar from '../../../components/Avatar/Avatar.jsx';
import Button from '../../../components/Button/Button.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import Popover from '../../../components/Popover/Popover.jsx';
import { people } from '../../../utils/storage.js';
import { comments } from '../../../utils/commentStore.js';

function Search({ label, value, onChange }) {
  return (
    <div className="popover__search">
      <Icon name="search" size={16} />
      <input
        type="text"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        // The picker was just opened by the user, so typing should search right away.
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
      />
    </div>
  );
}

const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

// ↑/↓ between the search field and the options.
function moveFocus(e) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const els = [...e.currentTarget.querySelectorAll('input, .popover__item')];
  const i = els.indexOf(document.activeElement);
  const next = els[i + (e.key === 'ArrowDown' ? 1 : -1)];
  if (!next) return;
  e.preventDefault();
  next.focus();
}

/** Props: anchorRef, placement, value (person ids), onChange(ids), onClose(returnFocus). */
export function ResolverPicker({ anchorRef, placement, value, onChange, onClose }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const match = people().filter((p) => p.name.toLowerCase().includes(q));
  const rest = match.filter((p) => !value.includes(p.id));
  const chosen = people().filter((p) => value.includes(p.id));

  const row = (p, on) => (
    <button
      key={p.id}
      type="button"
      className="popover__item"
      aria-pressed={on}
      onClick={() => onChange(toggle(value, p.id))}
    >
      <Avatar person={p} size="md" />
      <span className="popover__label">{p.name}</span>
      {on && <Icon name="check" size={16} className="popover__check" />}
    </button>
  );

  return (
    <Popover
      anchorRef={anchorRef}
      placement={placement}
      onClose={onClose}
      heading="Resolver"
      className="popover--wide"
      role="dialog"
      aria-label="Resolver"
    >
      {/* Only adds arrow keys between the controls inside. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div onKeyDown={moveFocus}>
        <Search label="Search for a team member" value={query} onChange={setQuery} />
        <div className="popover__list">
          {rest.map((p) => row(p, false))}
          {!rest.length && (
            <p className="popover__empty">
              {!q && 'Everyone is assigned.'}
              {q && (match.length ? 'No other team members match.' : 'No team members match.')}
            </p>
          )}
        </div>
        {chosen.length > 0 && (
          <div className="popover__list" role="group" aria-label="Assigned">
            {chosen.map((p) => row(p, true))}
          </div>
        )}
        <div className="popover__actions">
          <Button size="sm" onClick={() => onClose(true)}>
            Close
          </Button>
        </div>
      </div>
    </Popover>
  );
}

/** Props: anchorRef, placement, value (comment codes), exclude (code), onChange, onClose. */
export function RelatePicker({ anchorRef, placement, value, exclude, onChange, onClose }) {
  const [query, setQuery] = useState('');
  const id = useId();
  const q = query.trim().toLowerCase();
  const all = comments.all().filter((c) => c.code !== exclude);
  const match = (c) => `${c.code} ${c.text}`.toLowerCase().includes(q);
  const related = all.filter((c) => value.includes(c.code));
  const others = all.filter((c) => !value.includes(c.code) && match(c));

  const row = (c, on) => (
    <button
      key={c.code}
      type="button"
      className="popover__item popover__item--comment"
      aria-pressed={on}
      onClick={() => onChange(toggle(value, c.code))}
    >
      <span className="popover__code">{c.code}</span>
      <span className="popover__label">{c.text}</span>
      {on && <Icon name="check" size={16} className="popover__check" />}
    </button>
  );

  return (
    <Popover
      anchorRef={anchorRef}
      placement={placement}
      onClose={onClose}
      heading="Relate a comment"
      className="popover--xwide"
      role="dialog"
      aria-label="Relate a comment"
    >
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div onKeyDown={moveFocus}>
        <Search label="Search for a comment" value={query} onChange={setQuery} />
        {related.length > 0 && (
          <div className="popover__list" role="group" aria-labelledby={id}>
            <span id={id} className="visually-hidden">
              Related
            </span>
            {related.map((c) => row(c, true))}
          </div>
        )}
        <div className="popover__list">
          {others.map((c) => row(c, false))}
          {!others.length && (
            <p className="popover__empty">
              {related.some(match) ? 'No other comments match.' : 'No comments match.'}
            </p>
          )}
        </div>
      </div>
    </Popover>
  );
}
