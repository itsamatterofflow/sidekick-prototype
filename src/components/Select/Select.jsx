// Library: Dropdowns (224:1009) + Dropdown Menus. Single- or multi-select listbox
// (multi uses the library's "Leading Elements on List items" checkbox rows).
// Figma: "Lead" (leading person icon) in Review Details; status select ("Accepting
// Comments") in the published header (size 'sm').
// Props: id, labelId (from Field) or aria-label, options [{ value, label, icon? }], value,
// onChange(value | value[]), onBlur(), multiple (value is an array; menu stays open), placeholder, leadingIcon, heading (menu group label),
// invalid, disabled, size 'md' | 'sm' | 'compact' (Home toolbar), triggerLabel (node shown
// in the trigger instead of the value, e.g. "Filters ③"), aria-describedby, className, triggerRef (callback
// ref to the trigger button, e.g. to focus it on a failed submit), searchable (search field at
// the top of the menu, e.g. "Search for a team member" in the Task List builder 5623:396796),
// searchPlaceholder.
import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import '../Field/Field.css';
import './Select.css';

export default function Select({
  id,
  labelId,
  options,
  value,
  onChange,
  onBlur,
  placeholder = 'Choose item',
  leadingIcon,
  heading,
  invalid,
  disabled,
  size = 'md',
  className = '',
  triggerRef: externalRef,
  multiple = false,
  searchable = false,
  searchPlaceholder = 'Search',
  triggerLabel,
  'aria-label': ariaLabel,
  'aria-describedby': describedBy,
}) {
  const auto = useId();
  const baseId = id || `s${auto}`;
  const listId = `${baseId}-listbox`;
  const valueId = `${baseId}-value`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ text: '', at: 0 });
  const searchRef = useRef(null);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown =
    searchable && q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;

  const values = multiple ? (Array.isArray(value) ? value : []) : [value];
  const isSelected = (v) => values.includes(v);
  const selectedIndex = options.findIndex((o) => isSelected(o.value));
  const selected = multiple ? null : options[selectedIndex];
  const display = multiple
    ? options
        .filter((o) => isSelected(o.value))
        .map((o) => o.label)
        .join(', ')
    : selected?.label;

  const openList = (index = selectedIndex >= 0 ? selectedIndex : 0) => {
    setQuery('');
    setActive(index);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  const choose = (index) => {
    const opt = shown[index];
    if (!opt) return;
    if (multiple) {
      const next = isSelected(opt.value)
        ? values.filter((v) => v !== opt.value)
        : options.map((o) => o.value).filter((v) => v === opt.value || isSelected(v));
      onChange?.(next);
      return; // stay open so several can be picked
    }
    onChange?.(opt.value);
    close();
  };

  useEffect(() => {
    if (open) (searchRef.current || listRef.current)?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) {
        setOpen(false);
        onBlur?.();
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open, onBlur]);

  const onTriggerKey = (e) => {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  };

  const onListKey = (e) => {
    const last = shown.length - 1;
    const moves = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (e.key in moves) {
      e.preventDefault();
      setActive(moves[e.key]);
    } else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      setOpen(false);
      onBlur?.();
    } else if (e.key.length === 1 && !searchable) {
      const now = e.timeStamp;
      typed.current.text = (now - typed.current.at > 600 ? '' : typed.current.text) + e.key;
      typed.current.at = now;
      const i = options.findIndex((o) =>
        o.label.toLowerCase().startsWith(typed.current.text.toLowerCase()),
      );
      if (i >= 0) setActive(i);
    }
  };

  const onTriggerBlur = (e) => {
    if (!open && !wrapRef.current?.contains(e.relatedTarget)) onBlur?.();
  };

  return (
    <div className={`select select--${size} ${className}`} ref={wrapRef}>
      <button
        ref={(el) => {
          triggerRef.current = el;
          if (typeof externalRef === 'function') externalRef(el);
        }}
        id={baseId}
        type="button"
        className={`control select__trigger ${open ? 'select__trigger--open' : ''} ${invalid ? 'control--invalid' : ''} ${disabled ? 'control--disabled' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={labelId ? `${labelId} ${valueId}` : undefined}
        aria-label={ariaLabel ? `${ariaLabel}: ${display || placeholder}` : undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKey}
        onBlur={onTriggerBlur}
      >
        {(selected?.icon || leadingIcon) && (
          <Icon
            name={selected?.icon || leadingIcon}
            size={16}
            className="control__icon select__lead"
          />
        )}
        <span
          id={valueId}
          className={display || triggerLabel ? 'select__value' : 'select__placeholder'}
        >
          {triggerLabel || display || placeholder}
        </span>
        <Icon name="chevron-down" size={16} className="control__icon select__chevron" />
      </button>
      {open && (
        <div className={searchable ? 'select__pop' : 'select__pop select__pop--bare'}>
          {searchable && (
            <div className="select__search">
              <input
                ref={searchRef}
                type="search"
                className="select__search-input"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                aria-controls={listId}
                aria-activedescendant={shown.length ? `${baseId}-opt-${active}` : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onListKey}
              />
              <Icon name="search" size={16} className="control__icon" />
            </div>
          )}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            className={`select__menu ${searchable ? 'select__menu--searchable' : ''}`}
            aria-labelledby={labelId}
            aria-label={labelId ? undefined : ariaLabel}
            aria-multiselectable={multiple || undefined}
            aria-activedescendant={`${baseId}-opt-${active}`}
            onKeyDown={onListKey}
          >
            {heading && (
              <li role="presentation" className="select__heading">
                {heading}
              </li>
            )}
            {shown.length === 0 && (
              <li role="presentation" className="select__heading">
                No matches
              </li>
            )}
            {shown.map((o, i) => (
              <li
                key={o.value}
                id={`${baseId}-opt-${i}`}
                role="option"
                aria-selected={isSelected(o.value)}
                className={`select__option ${i === active ? 'select__option--active' : ''}`}
                onMouseMove={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(i);
                }}
              >
                {multiple ? (
                  <Icon
                    name={isSelected(o.value) ? 'checkbox-on' : 'checkbox-off'}
                    size={16}
                    className={`select__box ${isSelected(o.value) ? 'select__box--on' : ''}`}
                  />
                ) : (
                  o.icon && <Icon name={o.icon} size={16} className="control__icon" />
                )}
                <span>{o.label}</span>
                {!multiple && o.value === value && (
                  <Icon name="check" size={16} className="select__check" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
