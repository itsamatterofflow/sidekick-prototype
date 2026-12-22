// Not in Figma yet: Lens / Digital Review Package / Task List builder placeholders.
// Route param `section`: lens | package | tasks.
import { Link, useParams } from 'react-router';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';
import NotFound from '../system/NotFound.jsx';

const BUILDER_SECTIONS = {
  lens: 'Lens builder',
  package: 'Digital Review Package builder',
  tasks: 'Task List builder',
};

export default function BuilderPlaceholder() {
  const { id, section } = useParams();
  const title = BUILDER_SECTIONS[section];
  if (!title) return <NotFound />;
  return (
    <main className="page">
      <Placeholder title={title} note="Screens coming from Figma later.">
        <Link to={`/reviews/${id}/builder`}>Back to Review Details</Link>
      </Placeholder>
    </main>
  );
}
