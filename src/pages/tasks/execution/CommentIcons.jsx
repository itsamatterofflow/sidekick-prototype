// Icons for comment priority and type (page 124:16232).
import Icon from '../../../components/Icon/Icon.jsx';

// Figma "Priority" icon: one exclamation mark per level (path from 124:16232's 16px icon).
export function PriorityIcon({ level, size = 16 }) {
  const marks = { high: 3, medium: 2, low: 1 }[level];
  if (!marks) return <Icon name="more-horizontal" size={size} />;
  const start = 8 - ((marks - 1) * 4.57 + 3.23) / 2;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      {Array.from({ length: marks }, (_, i) => (
        <path
          key={i}
          transform={`translate(${start + i * 4.57} 3.33)`}
          d="M0.015 1.853C-0.118 0.867 0.642 0 1.615 0C2.589 0 3.362 0.867 3.215 1.853L2.682 5.613C2.602 6.147 2.149 6.533 1.615 6.533C1.082 6.533 0.629 6.133 0.549 5.613L0.015 1.853ZM2.549 8.4C2.549 8.92 2.135 9.333 1.615 9.333C1.095 9.333 0.682 8.92 0.682 8.4C0.682 7.88 1.095 7.467 1.615 7.467C2.135 7.467 2.549 7.88 2.549 8.4Z"
        />
      ))}
    </svg>
  );
}

export const TypeIcon = ({ type, size = 16 }) => (
  <Icon
    name={{ standard: 'comment-filled', question: 'question', decision: 'decision' }[type]}
    size={size}
    className={`c-type c-type--${type}`}
  />
);
