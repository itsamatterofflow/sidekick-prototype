// Figma: "review details/default" (244427:59943), the published review. Built in plan step 4.
import { Link, useParams } from 'react-router';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';

export default function ReviewDetails() {
  const { id } = useParams();
  return (
    <main className="page">
      <Placeholder title="Review Details (published)" note="Built in step 4.">
        <Link to={`/reviews/${id}/tasks`}>Tasks</Link>
      </Placeholder>
    </main>
  );
}
