// Not in Figma yet (Primary Navigation, page 4934:62187): side panel opened from the ☰
// button. Links: Home, All Reviews; New review. Native <dialog>: focus trap, Escape and
// focus return come from the browser. Props: open, onClose().
import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router';
import Button from '../Button/Button.jsx';
import Icon from '../Icon/Icon.jsx';
import appIcon from '../../assets/review-app-icon.png';
import './NavDrawer.css';

const LINKS = [
  { to: '/', label: 'Home', icon: 'tasks', end: true },
  { to: '/reviews', label: 'All Reviews', icon: 'document', end: true },
];

export default function NavDrawer({ open, onClose }) {
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // Close when navigation happens (a link was followed).
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname && open) onClose();
    lastPath.current = pathname;
  }, [pathname, open, onClose]);

  return (
    // Backdrop click closes; keyboard users have Escape and the Close button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className="nav-drawer"
      aria-label="Navigation"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="nav-drawer__panel">
        <div className="nav-drawer__head">
          <span className="nav-drawer__brand">
            <img src={appIcon} alt="" width="20" height="20" />
            Sidekick
          </span>
          <Button
            variant="subtle"
            size="sm"
            icon="dismiss"
            aria-label="Close navigation"
            onClick={onClose}
          />
        </div>
        <Button as={NavLink} to="/reviews/new" icon="add" className="nav-drawer__new">
          New review
        </Button>
        <nav aria-label="Main">
          <ul className="nav-drawer__list">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className="nav-drawer__link">
                  <Icon name={l.icon} size={20} />
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </dialog>
  );
}
