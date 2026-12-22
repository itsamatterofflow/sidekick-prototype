// Figma: "review setup/review details/01" (5624:9029). Built in plan step 3.
import { Link, useParams } from 'react-router';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';

export default function ReviewBuilder() {
  const { id } = useParams();
  return (
    <main className="page">
      <Placeholder title="Review Builder: Review Details" note="Built in step 3.">
        <Link to={`/reviews/${id}/builder/lens`}>Lens</Link>
        <Link to={`/reviews/${id}/builder/package`}>Digital Review Package</Link>
        <Link to={`/reviews/${id}/builder/tasks`}>Tasks</Link>
      </Placeholder>
    </main>
  );
}
