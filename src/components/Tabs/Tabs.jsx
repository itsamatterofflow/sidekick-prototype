// Library: Tabs (Fluent 2), as in the DRP Model Content Selection modal (5623:388683:
// Classic / Containment / Packages). ←/→/Home/End move between tabs (automatic activation).
// Props: label (accessible name), tabs [{ key, label }], value, onChange(key), children
// (the active panel's content).
import { useId, useRef } from 'react';
import './Tabs.css';

export default function Tabs({ label, tabs, value, onChange, children }) {
  const base = useId();
  const refs = useRef([]);
  const index = tabs.findIndex((t) => t.key === value);

  const onKeyDown = (e) => {
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[
      e.key
    ];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + tabs.length) % tabs.length;
    onChange(tabs[i].key);
    refs.current[i]?.focus();
  };

  return (
    <div className="tabs">
      <div className="tabs__list" role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="tab"
            id={`${base}-tab-${t.key}`}
            aria-selected={t.key === value}
            aria-controls={`${base}-panel`}
            tabIndex={t.key === value ? 0 : -1}
            className="tabs__tab"
            onClick={() => onChange(t.key)}
            onKeyDown={onKeyDown}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        className="tabs__panel"
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${value}`}
      >
        {children}
      </div>
    </div>
  );
}
