// Figma: the white bar under the top bar ("Review Details" + Publish in 5624:9029;
// "Review Name" + status + tags + ⋮ in 244427:59943).
// Props: title, headingLevel (1), extras (node after the title), actions (node, right side),
// breadcrumb ({ label, to }: parent page before the title, as in the DRP builder 5623:388663).
import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import './PageHeader.css';

export default function PageHeader({ title, headingLevel = 1, extras, actions, breadcrumb }) {
  const Heading = `h${headingLevel}`;
  return (
    <div className="page-header">
      <div className="page-header__start">
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="page-header__crumbs">
            <Link to={breadcrumb.to}>{breadcrumb.label}</Link>
            <Icon name="chevron-right" size={12} />
          </nav>
        )}
        <Heading className="page-header__title">{title}</Heading>
        {extras}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}
