// Figma: app frame of the published Review Details (244427:59943): top bar with the
// review app icon, menu, page title, notifications and avatar; page header; content.
// Props: title (top bar), toolbar (node shown in the top bar instead of the title),
// header (PageHeader props: { title, extras, actions }; optional), headerEnd (replaces the
// notifications pill), fill (content fills the window without padding: task page), children.
import { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader/AppHeader.jsx';
import NavDrawer from '../components/NavDrawer/NavDrawer.jsx';
import PageHeader from '../components/PageHeader/PageHeader.jsx';
import { useToast } from '../components/Toast/useToast.js';
import { currentUser } from '../utils/storage.js';
import appIcon from '../assets/review-app-icon.png';
import './AppLayout.css';

export default function AppLayout({ title, toolbar, header, headerEnd, fill = false, children }) {
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);
  const toast = useToast();
  return (
    <div className={`app-layout ${fill ? 'app-layout--fill' : ''}`}>
      <AppHeader
        variant="app"
        title={title}
        user={currentUser()}
        notifications={2}
        end={headerEnd}
        logo={<img src={appIcon} alt="" width="20" height="20" />}
        onMenu={() => setNavOpen(true)}
        onNotifications={() =>
          toast.show({
            title: 'Notifications are coming later',
            description: 'They aren’t part of this prototype yet.',
            tone: 'info',
          })
        }
      >
        {toolbar}
      </AppHeader>
      <NavDrawer open={navOpen} onClose={closeNav} />
      {header && <PageHeader {...header} />}
      <main className="app-layout__main" id="main">
        {children}
      </main>
    </div>
  );
}
