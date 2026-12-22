// Not in Figma scope yet: Individual's Task Page / Task Execution (page 3702:83923).
import { Link, useParams } from 'react-router';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';

export default function TaskExecution() {
  const { id } = useParams();
  return (
    <main className="page">
      <Placeholder title="Task Execution" note="Screens coming from Figma later.">
        <Link to={`/reviews/${id}/tasks`}>Back to tasks</Link>
      </Placeholder>
    </main>
  );
}
