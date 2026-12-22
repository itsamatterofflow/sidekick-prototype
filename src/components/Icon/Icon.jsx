// Library: icons (Fluent 2). Props: name (key of ICONS), size (px, default 20), label
// (string; omit for decorative icons, which are hidden from screen readers), className.
import { ICONS } from './iconMap.js';

export default function Icon({ name, size = 20, label, className }) {
  const Glyph = ICONS[name];
  if (!Glyph) {
    if (import.meta.env.DEV) console.warn(`Icon "${name}" is not in iconMap.js`);
    return null;
  }
  if (typeof Glyph === 'string') {
    return (
      <img
        src={Glyph}
        width={size}
        height={size}
        alt={label || ''}
        className={className}
        style={{ objectFit: 'contain' }}
      />
    );
  }
  return (
    <Glyph
      className={className}
      fontSize={size}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  );
}
