// Library: Inputs → "Default Regular with Label" (212:63503). Wraps one control with its
// label, required mark, hint and error. Figma: Review Details labels ("Review Name*").
// Props: label, required, hint, error (string), id (optional), className, children:
// render function receiving control props { id, aria-invalid, aria-describedby,
// aria-required, labelId }.
import { useId } from 'react';
import Icon from '../Icon/Icon.jsx';
import './Field.css';

export default function Field({ label, required, hint, error, id, className = '', children }) {
  const auto = useId();
  const controlId = id || `f${auto}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const labelId = `${controlId}-label`;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`}>
      <label className="field__label" htmlFor={controlId} id={labelId}>
        {label}
        {required && (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children({
        id: controlId,
        labelId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
        'aria-required': required || undefined,
      })}
      {hint && !error && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={errorId}>
          <Icon name="error" size={14} />
          {error}
        </p>
      )}
    </div>
  );
}
