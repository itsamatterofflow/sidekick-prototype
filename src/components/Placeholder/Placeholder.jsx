// Not in Figma: gray labeled stand-in for screens or parts that aren't designed yet.
// Props: title (string), note (string, optional), children (optional actions/links).
import './Placeholder.css';

export default function Placeholder({ title, note, children }) {
  return (
    <section className="placeholder" aria-label={`${title} (placeholder)`}>
      <p className="placeholder__tag">Placeholder: not designed yet</p>
      <h1 className="placeholder__title">{title}</h1>
      {note && <p className="placeholder__note">{note}</p>}
      {children && <div className="placeholder__actions">{children}</div>}
    </section>
  );
}
