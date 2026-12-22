// Not in scope yet: Individual's Task Page / Task Execution (page 3702:83923).
import { Link, useParams } from 'react-router';
import AppLayout from '../../layouts/AppLayout.jsx';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';
import { reviews } from '../../utils/storage.js';
import NotFound from '../system/NotFound.jsx';

export default function TaskExecution() {
  const { id, taskId } = useParams();
  const review = reviews.get(id);
  const task = review?.tasks.find((t) => t.id === taskId);
  if (!task) return <NotFound />;
  return (
    <AppLayout title="Task" header={{ title: task.title }}>
      <Placeholder title="Task Execution" note="Screens coming from Figma later.">
        <Link to={`/reviews/${id}/tasks`}>Back to tasks</Link>
      </Placeholder>
    </AppLayout>
  );
}
