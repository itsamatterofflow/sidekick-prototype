// Not in Figma yet: Lens / Digital Review Package / Task List builder placeholders, inside
// the Review Builder layout (5624:9029). Route param `section`: lens | package | tasks.
import { Link, Navigate, useParams } from 'react-router';
import BuilderLayout from '../../layouts/BuilderLayout.jsx';
import { BUILDER_STEPS } from '../../layouts/builderSteps.js';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';
import { reviews } from '../../utils/storage.js';
import NotFound from '../system/NotFound.jsx';

const TITLES = {
  lens: 'Lens builder',
  package: 'Digital Review Package builder',
  tasks: 'Task List builder',
};

export default function BuilderPlaceholder() {
  const { id, section } = useParams();
  const review = reviews.get(id);
  const step = BUILDER_STEPS.find((s) => s.key === section);
  if (!review || !TITLES[section]) return <NotFound />;
  if (review.status !== 'draft') return <Navigate to={`/reviews/${id}`} replace />;
  return (
    <BuilderLayout review={review} current={section} title={step.label}>
      <Placeholder title={TITLES[section]} note="Screens coming from Figma later.">
        <Link to={`/reviews/${id}/builder`}>Back to Review Details</Link>
      </Placeholder>
    </BuilderLayout>
  );
}
