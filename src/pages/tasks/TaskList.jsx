// Not in Figma yet: the review's task list (reached from the Tasks card). Built in plan step 4.
import { Link, useParams } from 'react-router';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';

export default function TaskList() {
  const { id } = useParams();
  return (
    <main className="page">
      <Placeholder title="Tasks" note="Built in step 4.">
        <Link to={`/reviews/${id}/tasks/t1`}>Open a task</Link>
      </Placeholder>
    </main>
  );
}
