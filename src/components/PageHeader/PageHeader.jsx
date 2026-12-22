// Figma: the white bar under the top bar ("Review Details" + Publish in 5624:9029;
// "Review Name" + status + tags + ⋮ in 244427:59943).
// Props: title, headingLevel (1), extras (node after the title), actions (node, right side).
import './PageHeader.css';

export default function PageHeader({ title, headingLevel = 1, extras, actions }) {
  const Heading = `h${headingLevel}`;
  return (
    <div className="page-header">
      <div className="page-header__start">
        <Heading className="page-header__title">{title}</Heading>
        {extras}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}
