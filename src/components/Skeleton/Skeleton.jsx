// Not in the library: loading placeholder block. Props: width, height (CSS lengths), round.
import './Skeleton.css';

export default function Skeleton({ width = '100%', height = 16, round = false }) {
  return (
    <span
      className={`skeleton ${round ? 'skeleton--round' : ''}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
