// Figma: published Review Details side cards (244427:59943): Lens, Digital Review Package,
// Tasks (arrow →) and Workflow (disabled, "Coming soon!").
// Props: icon, label, to (route), disabled, tag (text shown when disabled).
import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import Tag from '../Tag/Tag.jsx';
import './LinkCard.css';

export default function LinkCard({ icon, label, to, disabled = false, tag = 'Coming soon!' }) {
  const body = (
    <>
      <Icon name={icon} size={24} className="link-card__icon" />
      <span className="link-card__label">{label}</span>
      {disabled ? (
        <Tag tone="soon">{tag}</Tag>
      ) : (
        <Icon name="arrow-right" size={20} className="link-card__arrow" />
      )}
    </>
  );
  return disabled ? (
    <div className="link-card link-card--disabled" aria-disabled="true">
      {body}
    </div>
  ) : (
    <Link className="link-card" to={to}>
      {body}
    </Link>
  );
}
