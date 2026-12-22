// Library: Toast Messages (836:8510): white card, title + optional description, optional
// leading status icon, dismiss ×. Shown top-right (library note), auto-dismiss after 5s.
// Props: children. Use the useToast() hook to show one.
import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Icon from '../Icon/Icon.jsx';
import { ToastContext } from './toastContext.js';
import './Toast.css';

const TONE_ICON = { success: 'check-circle', warning: 'warning', info: 'info', tip: 'lightbulb' };

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const seq = useRef(0);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback(
    ({ title, description, tone, duration = 5000 }) => {
      const id = ++seq.current;
      setToasts((t) => [...t, { id, title, description, tone }]);
      if (duration) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss],
  );
  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <section className="toasts" aria-label="Notifications" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              className="toast"
              role="status"
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.18 }}
            >
              {t.tone && (
                <Icon
                  name={TONE_ICON[t.tone]}
                  size={20}
                  className={`toast__icon toast__icon--${t.tone}`}
                />
              )}
              <div className="toast__text">
                <p className="toast__title">{t.title}</p>
                {t.description && <p className="toast__description">{t.description}</p>}
              </div>
              <button
                type="button"
                className="toast__close"
                aria-label="Dismiss notification"
                onClick={() => dismiss(t.id)}
              >
                <Icon name="dismiss" size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>
    </ToastContext.Provider>
  );
}
