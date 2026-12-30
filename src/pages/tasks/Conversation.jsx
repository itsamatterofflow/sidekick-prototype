// "Go to Conversation" on Home cards: opens the comment's conversation on its task page.
// All Conversations (GSK-106, page 5624:124328) isn't in scope yet.
import { Navigate, useParams } from 'react-router';

export default function Conversation() {
  const { id, taskId } = useParams();
  return <Navigate to={`/reviews/${id}/tasks/${taskId}`} replace />;
}
