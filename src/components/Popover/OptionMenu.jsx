// Menu in a Popover: heading, options with icon and check mark (Priority, Comment Type,
// Resolution Approval, Comment Options). ↑/↓/Home/End move, Enter picks, Escape closes.
// Props: anchorRef, onClose(returnFocus), placement, heading, label (accessible name; default
// heading), value (checked option; omit for plain actions), onSelect(value, element),
// options [{ value, label, icon (node), disabled, hint, submenu (bool) }].
import { useEffect, useRef } from 'react';
import Icon from '../Icon/Icon.jsx';
import Popover from './Popover.jsx';

export default function OptionMenu({
  anchorRef,
  onClose,
  placement,
  heading,
  label = heading,
  value,
  options,
  onSelect,
}) {
  const listRef = useRef(null);
  const choice = value !== undefined;
  const items = () => [...listRef.current.querySelectorAll('button:not(:disabled)')];

  useEffect(() => {
    const els = items();
    (els.find((el) => el.getAttribute('aria-checked') === 'true') || els[0])?.focus();
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'Tab') return onClose(true);
    const els = items();
    const i = els.indexOf(document.activeElement);
    const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: els.length - 1 }[e.key];
    if (go === undefined) return;
    e.preventDefault();
    els[(go + els.length) % els.length]?.focus();
  };

  return (
    <Popover anchorRef={anchorRef} onClose={onClose} placement={placement} heading={heading}>
      <div role="menu" tabIndex={-1} aria-label={label} ref={listRef} onKeyDown={onKeyDown}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role={choice ? 'menuitemradio' : 'menuitem'}
            aria-checked={choice ? o.value === value : undefined}
            aria-haspopup={o.submenu ? 'dialog' : undefined}
            className="popover__item"
            disabled={o.disabled}
            onClick={(e) => onSelect(o.value, e.currentTarget)}
          >
            {o.icon}
            <span className="popover__label">
              {o.label}
              {o.hint && <span className="popover__hint">{o.hint}</span>}
            </span>
            {choice && o.value === value && (
              <Icon name="check" size={16} className="popover__check" />
            )}
            {o.submenu && <Icon name="chevron-right" size={16} />}
          </button>
        ))}
      </div>
    </Popover>
  );
}
