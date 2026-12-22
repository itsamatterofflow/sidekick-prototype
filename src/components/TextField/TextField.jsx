// Library: Inputs → Default Regular / with Leading & Trailing Elements (212:63503).
// Props: leadingIcon, trailing (node), invalid, disabled, revealable (password with
// show/hide toggle), className, ...rest → <input>.
import { forwardRef, useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import '../Field/Field.css';

const TextField = forwardRef(function TextField(
  {
    leadingIcon,
    trailing,
    invalid,
    disabled,
    revealable,
    type = 'text',
    className = '',
    labelId: _labelId,
    ...rest
  },
  ref,
) {
  const [shown, setShown] = useState(false);
  const inputType = revealable ? (shown ? 'text' : 'password') : type;
  return (
    <div
      className={`control ${invalid ? 'control--invalid' : ''} ${disabled ? 'control--disabled' : ''} ${className}`}
    >
      {leadingIcon && <Icon name={leadingIcon} size={16} className="control__icon" />}
      <input
        ref={ref}
        className="control__input"
        type={inputType}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        {...rest}
      />
      {revealable && (
        <button
          type="button"
          className="control__toggle"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
        >
          <Icon name={shown ? 'eye' : 'eye-off'} size={20} />
        </button>
      )}
      {trailing}
    </div>
  );
});

export default TextField;
