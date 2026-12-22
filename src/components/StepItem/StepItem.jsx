// Figma: Review Builder side list (5624:9029): Review Details · Lens · Digital Review
// Package · Tasks · Workflow. Render inside <ol className="step-list">.
// Props: icon, label, status 'current' | 'start' | 'edit' | 'soon', to (route).
import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import Tag from '../Tag/Tag.jsx';
import './StepItem.css';

const STATUS = {
  current: { text: 'Current', tone: 'neutral' },
  start: { text: 'Start', tone: 'primary' },
  edit: { text: 'Edit', tone: 'primary' },
  soon: { text: 'Coming soon!', tone: 'soon' },
};

export default function StepItem({ icon, label, status = 'start', to }) {
  const s = STATUS[status];
  const body = (
    <>
      <Icon name={icon} size={24} className="step-item__icon" />
      <span className="step-item__label">{label}</span>
      <Tag tone={s.tone}>{s.text}</Tag>
    </>
  );
  return (
    <li className={`step-item step-item--${status}`}>
      {status === 'soon' ? (
        <span className="step-item__row" aria-disabled="true">
          {body}
        </span>
      ) : (
        <Link
          className="step-item__row"
          to={to}
          aria-current={status === 'current' ? 'step' : undefined}
        >
          {body}
        </Link>
      )}
    </li>
  );
}
