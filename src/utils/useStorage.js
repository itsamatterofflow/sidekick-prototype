import { useSyncExternalStore } from 'react';

// Re-render when storage.js writes anything (same tab) or another tab changes localStorage.
let version = 0;
const subscribe = (cb) => {
  const bump = () => {
    version++;
    cb();
  };
  window.addEventListener('sidekick:storage', bump);
  window.addEventListener('storage', bump);
  return () => {
    window.removeEventListener('sidekick:storage', bump);
    window.removeEventListener('storage', bump);
  };
};

/** Returns a number that changes on every storage write; pass it to useMemo deps. */
export const useStorageVersion = () => useSyncExternalStore(subscribe, () => version);
