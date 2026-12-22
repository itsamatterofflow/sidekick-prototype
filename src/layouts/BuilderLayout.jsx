// Figma: Review Builder frame (5624:9029): top bar "Review Builder", page header, content
// column (994px) + step list (350px). Shared by Review Details and the placeholder steps.
// Props: review, current 'details' | 'lens' | 'package' | 'tasks', title (page header),
// actions (page header right side), children (main column).
import AppHeader from '../components/AppHeader/AppHeader.jsx';
import PageHeader from '../components/PageHeader/PageHeader.jsx';
import StepItem from '../components/StepItem/StepItem.jsx';
import { currentUser } from '../utils/storage.js';
import { BUILDER_STEPS } from './builderSteps.js';
import mark from '../assets/sidekick-mark.png';
import './BuilderLayout.css';

export default function BuilderLayout({ review, current, title, actions, children }) {
  const me = currentUser();
  const base = `/reviews/${review?.id}/builder`;
  return (
    <div className="builder">
      <AppHeader
        variant="builder"
        title="Review Builder"
        user={me}
        logo={<img src={mark} alt="" width="20" height="20" />}
      />
      <PageHeader title={title} actions={actions} />
      <div className="builder__body">
        <nav className="builder__steps" aria-label="Review setup steps">
          <ol className="step-list">
            {BUILDER_STEPS.map((s) => (
              <StepItem
                key={s.key}
                icon={s.icon}
                label={s.label}
                to={base + s.path}
                status={s.key === current ? 'current' : s.key === 'details' ? 'edit' : 'start'}
              />
            ))}
            <StepItem icon="workflow" label="Workflow" status="soon" />
          </ol>
        </nav>
        <main className="builder__main" id="main">
          {children}
        </main>
      </div>
    </div>
  );
}
