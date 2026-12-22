// Library: Spinner (Fluent). Figma: Login "Spinner" 4226:288218.
// Props: label (visible text, e.g. "Signing in…"; omit for icon-only), size (px, default 16).
import './Spinner.css';

export default function Spinner({ label, size = 16 }) {
  return (
    <span className="spinner" role="status">
      <span className="spinner__ring" style={{ width: size, height: size }} aria-hidden="true" />
      {label ? <span>{label}</span> : <span className="visually-hidden">Loading</span>}
    </span>
  );
}
