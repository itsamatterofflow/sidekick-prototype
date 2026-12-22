// Route guard (not in Figma): pages need a session; otherwise go to /signin and come back
// to the same page after signing in. Re-renders on storage writes, so signing out (header
// avatar menu, Demo panel Reset) sends you to Login straight away.
import { Navigate, Outlet, useLocation } from 'react-router';
import { session } from '../utils/storage.js';
import { useStorageVersion } from '../utils/useStorage.js';

export default function RequireAuth() {
  useStorageVersion();
  const location = useLocation();
  if (session.get()) return <Outlet />;
  const from = location.pathname + location.search + location.hash;
  return <Navigate to="/signin" replace state={{ from }} />;
}
