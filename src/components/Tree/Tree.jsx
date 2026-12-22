// Library: Tree / explorer rows as used in the DRP builder (Repository Explorer 5623:388667,
// Project Explorer 5623:388683): chevron, icon, label, check mark when selected.
// ARIA tree (flat list with aria-level): ↑/↓ move, → expands or enters, ← collapses or goes
// to the parent, Home/End, Enter/Space selects (or toggles a branch that can't be selected).
// Props: label (accessible name), items [{ id, label, icon, children, selectable, disabled,
// hint }], expanded (Set of ids), onToggle(id), selected (Set of ids), onSelect(item),
// multiselectable (bool), emptyText.
import { useMemo, useRef, useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import './Tree.css';

function flatten(items, expanded, level = 1, parentId = null, out = []) {
  items.forEach((item, i) => {
    const hasChildren = Boolean(item.children?.length);
    const open = hasChildren && expanded.has(item.id);
    out.push({ item, level, parentId, hasChildren, open, pos: i + 1, size: items.length });
    if (open) flatten(item.children, expanded, level + 1, item.id, out);
  });
  return out;
}

export default function Tree({
  label,
  items,
  expanded,
  onToggle,
  selected = new Set(),
  onSelect,
  multiselectable = false,
  emptyText = 'Nothing to show',
}) {
  const rows = useMemo(() => flatten(items, expanded), [items, expanded]);
  const [focusId, setFocusId] = useState(null);
  const refs = useRef(new Map());
  const activeId = rows.some((r) => r.item.id === focusId) ? focusId : rows[0]?.item.id;

  const focusRow = (row) => {
    if (!row) return;
    setFocusId(row.item.id);
    refs.current.get(row.item.id)?.focus();
  };

  const activate = (row) => {
    if (row.item.disabled) return;
    if (row.item.selectable) onSelect?.(row.item);
    else if (row.hasChildren) onToggle(row.item.id);
  };

  const onKeyDown = (e, row, i) => {
    const keys = {
      ArrowDown: () => focusRow(rows[i + 1]),
      ArrowUp: () => focusRow(rows[i - 1]),
      Home: () => focusRow(rows[0]),
      End: () => focusRow(rows[rows.length - 1]),
      ArrowRight: () => {
        if (row.hasChildren && !row.open) onToggle(row.item.id);
        else if (row.open) focusRow(rows[i + 1]);
      },
      ArrowLeft: () => {
        if (row.open) onToggle(row.item.id);
        else focusRow(rows.find((r) => r.item.id === row.parentId));
      },
      Enter: () => activate(row),
      ' ': () => activate(row),
    };
    if (!keys[e.key]) return;
    e.preventDefault();
    keys[e.key]();
  };

  if (!rows.length) return <p className="tree__empty">{emptyText}</p>;

  return (
    <ul className="tree" role="tree" aria-label={label} aria-multiselectable={multiselectable}>
      {rows.map((row, i) => {
        const { item } = row;
        const isSelected = selected.has(item.id);
        return (
          <li
            key={item.id}
            ref={(el) => (el ? refs.current.set(item.id, el) : refs.current.delete(item.id))}
            role="treeitem"
            aria-level={row.level}
            aria-posinset={row.pos}
            aria-setsize={row.size}
            aria-expanded={row.hasChildren ? row.open : undefined}
            aria-selected={item.selectable ? isSelected : undefined}
            aria-disabled={item.disabled || undefined}
            tabIndex={item.id === activeId ? 0 : -1}
            className={`tree__row ${isSelected ? 'tree__row--selected' : ''} ${
              item.disabled ? 'tree__row--disabled' : ''
            }`}
            style={{ '--tree-level': row.level - 1 }}
            onClick={() => {
              setFocusId(item.id);
              activate(row);
            }}
            onKeyDown={(e) => onKeyDown(e, row, i)}
          >
            <span
              className="tree__chevron"
              aria-hidden="true"
              onClick={(e) => {
                if (!row.hasChildren || !item.selectable) return;
                e.stopPropagation();
                onToggle(item.id);
              }}
            >
              {row.hasChildren && (
                <Icon name={row.open ? 'chevron-down' : 'chevron-right'} size={12} />
              )}
            </span>
            {item.icon && <Icon name={item.icon} size={16} className="tree__icon" />}
            <span className="tree__label">{item.label}</span>
            {item.hint && <span className="tree__hint">{item.hint}</span>}
            {isSelected && <Icon name="check" size={16} className="tree__check" />}
          </li>
        );
      })}
    </ul>
  );
}
