// Not in Figma: the published review's task list (reached from the Tasks card on
// 244427:59943). Built from library patterns: card rows with assignee and status tag.
// Each task opens Task Execution (placeholder; page 3702:83923).
import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import AppLayout from '../../layouts/AppLayout.jsx';
import Avatar from '../../components/Avatar/Avatar.jsx';
import Button from '../../components/Button/Button.jsx';
import Icon from '../../components/Icon/Icon.jsx';
import Skeleton from '../../components/Skeleton/Skeleton.jsx';
import Tag from '../../components/Tag/Tag.jsx';
import { personById, reviews } from '../../utils/storage.js';
import NotFound from '../system/NotFound.jsx';
import './Tasks.css';

const STATUS_TONE = { 'Not started': 'neutral', 'In progress': 'primary', Complete: 'success' };

export default function TaskList() {
  const { id } = useParams();
  const [state, setState] = useState({ id: null, review: undefined });

  useEffect(() => {
    let live = true;
    reviews.load(id).then((review) => live && setState({ id, review }));
    return () => {
      live = false;
    };
  }, [id]);

  const loading = state.id !== id;
  const review = state.review;
  if (!loading && !review) return <NotFound />;
  if (!loading && review.status === 'draft')
    return <Navigate to={`/reviews/${id}/builder/tasks`} replace />;

  const back = (
    <Button as={Link} to={`/reviews/${id}`} variant="secondary" size="sm" icon="arrow-left">
      Review Details
    </Button>
  );

  return (
    <AppLayout
      title="Tasks"
      header={{ title: loading ? 'Tasks' : `Tasks · ${review.name}`, actions: back }}
    >
      <div className="tasks">
        {loading ? (
          <div className="tasks__list" role="status" aria-busy="true" aria-label="Loading tasks">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={56} />
            ))}
          </div>
        ) : review.tasks.length === 0 ? (
          <div className="tasks__empty">
            <Icon name="tasks" size={32} />
            <h2 className="tasks__empty-title">No tasks yet</h2>
            <p>Tasks for this review are set up in the Task List builder.</p>
          </div>
        ) : (
          <ul className="tasks__list">
            {review.tasks.map((t) => {
              const assignee = personById(t.assigneeId);
              return (
                <li key={t.id}>
                  <Link className="task-row" to={`/reviews/${id}/tasks/${t.id}`}>
                    <Icon name="tasks" size={20} className="task-row__icon" />
                    <span className="task-row__title">{t.title}</span>
                    {assignee && <Avatar person={assignee} size="sm" showName />}
                    <Tag tone={STATUS_TONE[t.status] || 'neutral'}>{t.status}</Tag>
                    <Icon name="arrow-right" size={16} className="task-row__icon" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AppLayout>
  );
}
