// Figma: top bar in Review Builder (5624:9029, variant "builder": logo + switcher chevron +
// "Review Builder") and in published Review Details (244427:59943, variant "app": app icon +
// menu + page title + notifications). Primary Navigation (4934:62187) will replace this later.
// Props: variant 'builder' | 'app', title, user (person), notifications (number),
// onMenu(), onNotifications(), logo (node), children (toolbar shown instead of the title,
// e.g. Home's facet / filter / sort controls in 244424:21604). The avatar opens an account
// menu with Sign out (not in Figma). end (node): replaces the notifications pill (task page).
import { Link, useNavigate } from 'react-router';
import Menu from '../Menu/Menu.jsx';
import { session } from '../../utils/storage.js';
import Avatar from '../Avatar/Avatar.jsx';
import Button from '../Button/Button.jsx';
import Icon from '../Icon/Icon.jsx';
import './AppHeader.css';

export default function AppHeader({
  variant = 'builder',
  title,
  user,
  notifications = 0,
  onMenu,
  onNotifications,
  logo,
  end,
  children,
}) {
  const navigate = useNavigate();
  const signOut = () => {
    session.signOut();
    navigate('/signin', { replace: true });
  };
  const mark = logo || <span className="app-header__logo-placeholder">logo</span>;
  return (
    <header className={`app-header app-header--${variant}`}>
      <div className="app-header__start">
        {variant === 'builder' ? (
          <>
            <Link to="/" className="app-header__home" aria-label="Sidekick home">
              {mark}
              <Icon name="chevron-down" size={12} className="app-header__switch" />
            </Link>
            <span className="app-header__title">{title}</span>
          </>
        ) : (
          <>
            <Link to="/" className="app-header__home" aria-label="Sidekick home">
              {mark}
            </Link>
            <Button
              variant="subtle"
              size="sm"
              icon="menu"
              aria-label="Open navigation"
              onClick={onMenu}
            />
            {children || <span className="app-header__title">{title}</span>}
          </>
        )}
      </div>
      <div className="app-header__end">
        {end}
        {variant === 'app' && !end && (
          <button
            type="button"
            className="app-header__alerts"
            onClick={onNotifications}
            aria-label={`Notifications, ${notifications} unread`}
          >
            <Icon name="alert" size={16} />
            <span aria-hidden="true">{notifications}</span>
          </button>
        )}
        {user && (
          <Menu
            label={`Account: ${user.name}`}
            trigger={<Avatar person={user} />}
            items={[{ label: 'Sign out', onSelect: signOut }]}
          />
        )}
      </div>
    </header>
  );
}
