// Fluent Avatar as used in the frames (header "MV", Lead / Created By lists).
// Photos aren't in the prototype, so every person gets initials on a tone.
// Props: person { name, initials, tone }, size 'sm' (16px) | 'md' (24px) | 'lg' (32px), showName (bool).
import './Avatar.css';

export default function Avatar({ person, size = 'md', showName = false }) {
  if (!person) return null;
  const circle = (
    <span
      className={`avatar avatar--${size} avatar--${person.tone || 'blue'}`}
      aria-hidden={showName || undefined}
      role={showName ? undefined : 'img'}
      aria-label={showName ? undefined : person.name}
      title={showName ? undefined : person.name}
    >
      {person.initials}
    </span>
  );
  if (!showName) return circle;
  return (
    <span className="avatar-name">
      {circle}
      <span>{person.name}</span>
    </span>
  );
}
