// Library: Inputs → Default Textarea (212:63503). Figma: Purpose / Description / Guidance
// (112px tall). Props: invalid, disabled, rows (default 5), ...rest → <textarea>.
import { forwardRef } from 'react';
import './TextArea.css';

const TextArea = forwardRef(function TextArea(
  { invalid, disabled, rows = 5, className = '', labelId: _labelId, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      className={`textarea ${invalid ? 'textarea--invalid' : ''} ${className}`}
      {...rest}
    />
  );
});

export default TextArea;
