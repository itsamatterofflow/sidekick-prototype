// Not designed yet: the published review's Lens and Digital Review Package views
// (cards on 244427:59943). Route param `section`: lens | package.
import { Link, useParams } from 'react-router';
import AppLayout from '../../layouts/AppLayout.jsx';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';
import { reviews } from '../../utils/storage.js';
import NotFound from '../system/NotFound.jsx';

const TITLES = { lens: 'Lens', package: 'Digital Review Package' };

export default function ReviewSectionPlaceholder() {
  const { id, section } = useParams();
  const review = reviews.get(id);
  if (!review || review.status === 'draft' || !TITLES[section]) return <NotFound />;
  return (
    <AppLayout title={TITLES[section]} header={{ title: review.name }}>
      <Placeholder title={TITLES[section]} note="Screens coming from Figma later.">
        <Link to={`/reviews/${id}`}>Back to Review Details</Link>
      </Placeholder>
    </AppLayout>
  );
}
