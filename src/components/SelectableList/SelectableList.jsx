// Library: list rows with check mark (DRP "Project Browser", 5623:388683): header with a
// title and "Select All", rows that toggle on click / Space / Enter, ↑/↓/Home/End to move.
// Props: title, items [{ id, label, hint }], selected (Set), onChange(nextSet), emptyText,
// single (one choice: no Select All; picking a row passes a Set with only that row).
import { useId, useRef, useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import './SelectableList.css';

export default function SelectableList({ title, items, selected, onChange, emptyText, single }) {
  const titleId = useId();
  const [focusId, setFocusId] = useState(null);
  const refs = useRef(new Map());
  const activeId = items.some((i) => i.id === focusId) ? focusId : items[0]?.id;
  const allOn = items.length > 0 && items.every((i) => selected.has(i.id));

  const toggle = (id) => {
    if (single) {
      onChange(selected.has(id) ? new Set() : new Set([...selected, id]));
      return;
    }
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };
  const toggleAll = () => {
    const next = new Set(selected);
    items.forEach((i) => (allOn ? next.delete(i.id) : next.add(i.id)));
    onChange(next);
  };
  const move = (i) => {
    const item = items[Math.max(0, Math.min(items.length - 1, i))];
    if (!item) return;
    setFocusId(item.id);
    refs.current.get(item.id)?.focus();
  };
  const onKeyDown = (e, i, id) => {
    const keys = {
      ArrowDown: () => move(i + 1),
      ArrowUp: () => move(i - 1),
      Home: () => move(0),
      End: () => move(items.length - 1),
      ' ': () => toggle(id),
      Enter: () => toggle(id),
    };
    if (!keys[e.key]) return;
    e.preventDefault();
    keys[e.key]();
  };

  return (
    <div className="slist">
      <div className="slist__header">
        <span className="slist__title" id={titleId}>
          {title}
        </span>
        {!single && (
          <label className="slist__all">
            <input
              type="checkbox"
              checked={allOn}
              disabled={!items.length}
              onChange={toggleAll}
              aria-describedby={titleId}
            />
            Select All
          </label>
        )}
      </div>
      {items.length ? (
        <ul
          className="slist__list"
          role="listbox"
          aria-labelledby={titleId}
          aria-multiselectable={single ? undefined : true}
        >
          {items.map((item, i) => {
            const on = selected.has(item.id);
            return (
              <li
                key={item.id}
                ref={(el) => (el ? refs.current.set(item.id, el) : refs.current.delete(item.id))}
                role="option"
                aria-selected={on}
                tabIndex={item.id === activeId ? 0 : -1}
                className={`slist__row ${on ? 'slist__row--on' : ''}`}
                onClick={() => {
                  setFocusId(item.id);
                  toggle(item.id);
                }}
                onKeyDown={(e) => onKeyDown(e, i, item.id)}
              >
                <span className="slist__label">{item.label}</span>
                {item.hint && <span className="slist__hint">{item.hint}</span>}
                {on && <Icon name="check" size={16} className="slist__check" />}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="slist__empty">{emptyText}</p>
      )}
    </div>
  );
}
