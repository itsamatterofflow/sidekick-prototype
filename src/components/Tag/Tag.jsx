// Figma: status tags in Review Builder (Current, Start, Static Review, Coming soon!) and the
// published header (Static, Locked/Closed date chips). Props: tone 'neutral' | 'primary' |
// 'container' | 'soon' | 'outline' | 'success', size 'sm' (24px) | 'md' (40px), icon, children.
import Icon from '../Icon/Icon.jsx';
import './Tag.css';

export default function Tag({ tone = 'primary', size = 'sm', icon, className = '', children }) {
  return (
    <span className={`tag tag--${tone} tag--${size} ${className}`}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </span>
  );
}
