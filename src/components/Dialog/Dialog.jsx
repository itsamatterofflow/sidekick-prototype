// Figma: "For Login Assistance" overlay (8174:586100); also used for confirms.
// Native <dialog> + showModal: focus trap, Escape and focus return come from the browser.
// Props: open, onClose(), title, children, actions (node), size 'sm' | 'md' | 'lg' (800px, DRP
// modals), dismissible (× button, last in tab order so the first field gets focus), className.
import { useEffect, useId, useRef } from 'react';
import Icon from '../Icon/Icon.jsx';
import './Dialog.css';

export default function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
  size = 'sm',
  dismissible = false,
  className = '',
}) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    // Backdrop click closes; keyboard users have Escape (native) and the dialog's buttons.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className={`dialog dialog--${size} ${className}`}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose?.()}
    >
      {open && (
        <div className="dialog__content">
          <h2 className="dialog__title" id={titleId}>
            {title}
          </h2>
          <div className="dialog__body">{children}</div>
          {actions && <div className="dialog__actions">{actions}</div>}
          {dismissible && (
            <button type="button" className="dialog__close" aria-label="Close" onClick={onClose}>
              <Icon name="dismiss" size={16} />
            </button>
          )}
        </div>
      )}
    </dialog>
  );
}
