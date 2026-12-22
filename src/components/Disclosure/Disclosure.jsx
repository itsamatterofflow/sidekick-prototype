// Figma: collapsible Purpose / Description / Guidance sections (244427:59943).
// Props: title, defaultOpen (true), headingLevel (2), children.
import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Icon from '../Icon/Icon.jsx';
import './Disclosure.css';

export default function Disclosure({ title, defaultOpen = true, headingLevel = 2, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const Heading = `h${headingLevel}`;
  return (
    <section className="disclosure">
      <Heading className="disclosure__heading">
        <button
          type="button"
          className="disclosure__button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          <span>{title}</span>
          <Icon
            name="chevron-down"
            size={20}
            className={`disclosure__chevron ${open ? 'disclosure__chevron--open' : ''}`}
          />
        </button>
      </Heading>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            className="disclosure__panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div className="disclosure__body">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
