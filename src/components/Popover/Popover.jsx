// Floating panel anchored to an element: the menus and pickers of the Commenting frames
// (page 124:16232). Rendered in <body> so the scrolling comments panel can't clip it, kept
// inside the window, and flipped when there is no room. Closes on an outside click or Escape.
// Props: anchorRef, onClose(returnFocus), placement 'bottom-start' | 'bottom-end' |
// 'top-start' | 'right-end', heading (small caps label), className, children, ...rest → root.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Popover.css';

const GAP = 4;
const EDGE = 8;

export default function Popover({
  anchorRef,
  onClose,
  placement = 'bottom-start',
  heading,
  className = '',
  children,
  ...rest
}) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Runs after every render: the content (search results) changes the panel's size.
  useLayoutEffect(() => {
    const place = () => {
      const el = ref.current;
      const a = anchorRef.current?.getBoundingClientRect();
      if (!el || !a) return;
      const { offsetWidth: w, offsetHeight: h } = el;
      const [side, align] = placement.split('-');
      let top;
      let left = align === 'end' ? a.right - w : a.left;
      if (side === 'right') {
        left = a.right + GAP;
        if (left + w > window.innerWidth - EDGE) left = a.left - w - GAP;
        top = a.bottom - h;
      } else {
        const above = a.top - h - GAP;
        const below = a.bottom + GAP;
        const fitsBelow = below + h <= window.innerHeight - EDGE;
        top = side === 'top' ? (above >= EDGE ? above : below) : fitsBelow ? below : above;
      }
      const clamp = (v, max) => Math.max(EDGE, Math.min(v, max));
      el.style.left = `${clamp(left, window.innerWidth - w - EDGE)}px`;
      el.style.top = `${clamp(top, window.innerHeight - h - EDGE)}px`;
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  });

  useEffect(() => {
    const onDown = (e) => {
      // Clicks in a popover opened from this one (Relate Comment…) also count as inside.
      if (e.target.closest?.('.popover') || anchorRef.current?.contains(e.target)) return;
      closeRef.current(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [anchorRef]);

  return createPortal(
    // Only catches Escape bubbling up from the focused control inside.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={ref}
      className={`popover ${className}`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        closeRef.current(true);
      }}
      {...rest}
    >
      {heading && <p className="popover__heading">{heading}</p>}
      {children}
    </div>,
    document.body,
  );
}
