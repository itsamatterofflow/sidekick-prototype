// Figma: app frame of the published Review Details (244427:59943): top bar with the
// review app icon, menu, page title, notifications and avatar; page header; content.
// Props: title (top bar), header (PageHeader props: { title, extras, actions }), children.
import { useNavigate } from 'react-router';
import AppHeader from '../components/AppHeader/AppHeader.jsx';
import PageHeader from '../components/PageHeader/PageHeader.jsx';
import { useToast } from '../components/Toast/useToast.js';
import { currentUser } from '../utils/storage.js';
import appIcon from '../assets/review-app-icon.png';
import './AppLayout.css';

export default function AppLayout({ title, header, children }) {
  const navigate = useNavigate();
  const toast = useToast();
  return (
    <div className="app-layout">
      <AppHeader
        variant="app"
        title={title}
        user={currentUser()}
        notifications={2}
        logo={<img src={appIcon} alt="" width="20" height="20" />}
        onMenu={() => navigate('/')}
        onNotifications={() =>
          toast.show({
            title: 'Notifications are coming later',
            description: 'They aren’t part of this prototype yet.',
            tone: 'info',
          })
        }
      />
      {header && <PageHeader {...header} />}
      <main className="app-layout__main" id="main">
        {children}
      </main>
    </div>
  );
}
