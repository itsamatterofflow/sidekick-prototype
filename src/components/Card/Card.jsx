// Figma: white panels with a 1px outline (Review Details form, published sections/cards).
// Props: as (element, default 'div'), padding 'none' | 'md' | 'lg', className, ...rest.
import './Card.css';

export default function Card({ as: Tag = 'div', padding = 'lg', className = '', ...rest }) {
  return <Tag className={`card card--pad-${padding} ${className}`} {...rest} />;
}
