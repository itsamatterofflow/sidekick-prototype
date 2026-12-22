// Not in scope yet: the conversation for a comment task (All Conversations, GSK-106,
// page 5624:124328). Reached from "Go to Conversation" on Home cards.
import { Link, useParams } from 'react-router';
import AppLayout from '../../layouts/AppLayout.jsx';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';
import { reviews } from '../../utils/storage.js';
import NotFound from '../system/NotFound.jsx';

export default function Conversation() {
  const { id, taskId } = useParams();
  const task = reviews.get(id)?.tasks.find((t) => t.id === taskId);
  if (!task) return <NotFound />;
  return (
    <AppLayout title="Conversation" header={{ title: task.title }}>
      <Placeholder title="Conversation" note="Screens coming from Figma later.">
        <Link to="/">Back to Home</Link>
      </Placeholder>
    </AppLayout>
  );
}
