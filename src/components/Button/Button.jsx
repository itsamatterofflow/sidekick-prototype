// Library: Buttons (114:1331; symbols 132:2140 variants, 182:2582 states).
// Props: variant 'primary' | 'secondary' | 'tertiary' | 'subtle' (borderless icon button),
// size 'md' (40px) | 'sm' (28px), icon / iconAfter (icon names), loading (bool: spinner,
// disabled, aria-busy), as (element or component, e.g. Link), ...rest → the element.
// Icon-only buttons must pass aria-label.
import Icon from '../Icon/Icon.jsx';
import './Button.css';

export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconAfter,
  loading = false,
  disabled,
  as: Tag = 'button',
  className = '',
  children,
  ...rest
}) {
  const iconOnly = !children;
  const classes = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    iconOnly && 'btn--icon-only',
    loading && 'btn--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const isButton = Tag === 'button';
  return (
    <Tag
      className={classes}
      {...(isButton ? { type: rest.type || 'button', disabled: disabled || loading } : {})}
      aria-disabled={!isButton && disabled ? true : undefined}
      aria-busy={loading || undefined}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 20} />}
      {children}
      {iconAfter && !loading && <Icon name={iconAfter} size={size === 'sm' ? 16 : 20} />}
      {loading && <span className="btn__spinner" aria-hidden="true" />}
    </Tag>
  );
}
