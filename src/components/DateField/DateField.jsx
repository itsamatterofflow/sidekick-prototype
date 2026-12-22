// Figma: Locking Date / Closing Date ("MM/dd/yyyy" with calendar icon and chevron).
// Uses the native date input so the browser's picker, locale and keyboard support work.
// Props: value ('yyyy-mm-dd'), invalid, disabled, ...rest → <input type="date">.
import { forwardRef } from 'react';
import Icon from '../Icon/Icon.jsx';
import '../Field/Field.css';
import './DateField.css';

const DateField = forwardRef(function DateField(
  { value, invalid, disabled, className = '', labelId: _labelId, ...rest },
  ref,
) {
  return (
    <div
      className={`control date-field ${value ? '' : 'date-field--empty'} ${invalid ? 'control--invalid' : ''} ${disabled ? 'control--disabled' : ''} ${className}`}
    >
      <Icon name="calendar" size={16} className="control__icon" />
      <input
        ref={ref}
        type="date"
        className="control__input date-field__input"
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        {...rest}
      />
      <Icon name="chevron-down" size={16} className="control__icon" />
    </div>
  );
});

export default DateField;
