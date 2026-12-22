// Library: Dropdown Menus (224:1009). Action menu behind a button, e.g. the ⋮ overflow in
// the published header. Props: label (accessible name of the trigger), icon ('more'),
// items [{ label, onSelect, disabled }], align 'end' | 'start', trigger (node: custom
// trigger content, e.g. the header Avatar, shown in a plain button instead of the icon).
import { useEffect, useId, useRef, useState } from 'react';
import Button from '../Button/Button.jsx';
import '../Select/Select.css';
import './Menu.css';

export default function Menu({ label, icon = 'more', items, align = 'end', trigger }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current.find((el) => el && !el.disabled)?.focus();
    const onDown = (e) => !wrapRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const triggerProps = {
    'aria-label': label,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => setOpen((o) => !o),
  };

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (e) => {
    const els = itemRefs.current.filter((el) => el && !el.disabled);
    const i = els.indexOf(document.activeElement);
    const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: els.length - 1 }[e.key];
    if (go !== undefined) {
      e.preventDefault();
      els[(go + els.length) % els.length]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div className="menu" ref={wrapRef}>
      {trigger ? (
        <button type="button" ref={triggerRef} className="menu__trigger" {...triggerProps}>
          {trigger}
        </button>
      ) : (
        <Button ref={triggerRef} variant="subtle" icon={icon} {...triggerProps} />
      )}
      {open && (
        <ul
          id={menuId}
          role="menu"
          aria-label={label}
          className={`select__menu menu__list menu__list--${align}`}
          onKeyDown={onKeyDown}
        >
          {items.map((item, i) => (
            <li role="none" key={item.label}>
              <button
                ref={(el) => (itemRefs.current[i] = el)}
                type="button"
                role="menuitem"
                className="menu__item"
                disabled={item.disabled}
                onClick={() => {
                  close();
                  item.onSelect?.();
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
