// Figma: Task Execution, entity centric view with Commenting Capabilities (page 124:16232):
// comments panel on the left, task bar and diagram on the right. The open conversation is in
// the URL (?conversation=c1 | new), so Back, links and reload work.
// Teammates' changes are simulated from the Demo panel (commentStore.simulate).
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import AppLayout from '../../layouts/AppLayout.jsx';
import Button from '../../components/Button/Button.jsx';
import Icon from '../../components/Icon/Icon.jsx';
import Tag from '../../components/Tag/Tag.jsx';
import { useToast } from '../../components/Toast/useToast.js';
import { diagramFor, entityLabel } from '../../seed/diagrams.js';
import { comments, incomingLabel } from '../../utils/commentStore.js';
import { formatYmd } from '../../utils/format.js';
import { currentUser, personById, reviews } from '../../utils/storage.js';
import { useStorageVersion } from '../../utils/useStorage.js';
import NotFound from '../system/NotFound.jsx';
import CommentProperties from './execution/CommentProperties.jsx';
import CommentsPanel from './execution/CommentsPanel.jsx';
import DiagramView from './execution/DiagramView.jsx';
import TaskBar from './execution/TaskBar.jsx';
import './execution/Comments.css';
import './execution/TaskExecution.css';

export default function TaskExecution() {
  const { id, taskId } = useParams();
  useStorageVersion(); // re-render on every change
  const review = reviews.get(id);
  const task = review?.tasks.find((t) => t.id === taskId);
  if (!task) return <NotFound />;
  if (review.status === 'draft') return <Navigate to={`/reviews/${id}/builder/tasks`} replace />;
  // A "resolve a comment" task is worked on in that comment's conversation.
  if (task.source)
    return (
      <Navigate
        to={`/reviews/${id}/tasks/${task.source.taskId}?conversation=${task.source.conversationId}`}
        replace
      />
    );
  return <TaskPage key={`${id}/${taskId}`} review={review} task={task} />;
}

function TaskPage({ review, task }) {
  const toast = useToast();
  const me = currentUser();
  const [params, setParams] = useSearchParams();
  const list = task.conversations || [];
  const requested = params.get('conversation');
  const conversation = list.find((c) => c.id === requested);
  const conversationId = requested === 'new' ? 'new' : conversation?.id || null;

  const [picked, setPicked] = useState(null); // entity clicked on the diagram
  const [commenting, setCommenting] = useState(false);
  const [markers, setMarkers] = useState(true);
  const [wide, setWide] = useState(false);
  const [fresh, setFresh] = useState(() => new Set());
  const [properties, setProperties] = useState(null); // { conversationId, messageId }
  const [drafts] = useState(() => new Map()); // unsent text per conversation; not rendered here

  // A page load already shows the latest state, so waiting changes are applied quietly.
  useEffect(() => {
    comments.refresh(review.id, task.id);
  }, [review.id, task.id]);

  const diagram = useMemo(() => diagramFor(task), [task]);
  const counts = {};
  list.forEach((c) => {
    if (c.entityId) counts[c.entityId] = (counts[c.entityId] || 0) + 1;
  });
  const shownIds = new Set((conversation ? [conversation] : list).map((c) => c.entityId));
  const selectedId = picked || conversation?.entityId || null;

  const open = (next) => {
    setParams(next ? { conversation: next } : {});
    setFresh(new Set());
    setWide(false);
    // Keep the entity for a new comment; otherwise the conversation decides what is selected.
    if (next !== 'new') setPicked(null);
    setCommenting(false);
  };

  const selectEntity = (entityId) => {
    if (commenting) {
      setPicked(entityId);
      if (conversationId !== 'new') open('new');
      setCommenting(false);
    } else setPicked(picked === entityId ? null : entityId);
  };

  const refresh = () => {
    const ops = comments.refresh(review.id, task.id);
    setFresh(new Set(ops.filter((o) => o.kind === 'new').map((o) => o.messageId)));
    const gone = ops.some(
      (o) => o.kind === 'delete' && conversation?.messages[0].id === o.messageId,
    );
    if (gone) open(null);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.show({ title: 'Link copied', tone: 'success' });
    } catch {
      toast.show({ title: 'Couldn’t copy the link', tone: 'warning' });
    }
  };

  const propsConversation = list.find((c) => c.id === properties?.conversationId);
  const propsMessage = propsConversation?.messages.find((m) => m.id === properties.messageId);
  const team = [...new Set([task.assigneeId, ...(review.leadIds || [])])]
    .map(personById)
    .filter(Boolean);

  return (
    <AppLayout
      title={task.title}
      fill
      toolbar={
        <div className="te-crumb">
          <Link to={`/reviews/${review.id}/tasks`}>
            <Icon name="arrow-left" size={16} />
            <span className="visually-hidden">Back to tasks: </span>
            <span className="te-crumb__name">{review.name}</span>
          </Link>
          <Tag>{task.code}</Tag>
        </div>
      }
      headerEnd={
        <Button
          variant="secondary"
          size="sm"
          iconAfter="chevron-down"
          onClick={() =>
            toast.show({
              title: 'Other views are coming later',
              description: 'This prototype shows the entity view.',
              tone: 'info',
            })
          }
        >
          Entity View
        </Button>
      }
    >
      <div className={`te ${wide ? 'te--wide' : ''}`}>
        {!wide && (
          <CommentsPanel
            task={task}
            review={review}
            me={me}
            conversationId={conversationId}
            entityName={entityLabel(task, picked)}
            highlightEntity={picked}
            freshIds={fresh}
            notice={incomingLabel(task.incoming)}
            getDraft={(key) => drafts.get(key)}
            saveDraft={(key, draft) => drafts.set(key, draft)}
            onRefresh={refresh}
            onOpen={open}
            onClearEntity={() => setPicked(null)}
            onPosted={async (fields) => {
              const isNew = conversationId === 'new';
              const cid = await comments.post(review.id, task.id, isNew ? null : conversationId, {
                ...fields,
                entityId: isNew ? picked : null,
              });
              if (isNew) open(cid);
            }}
            onEditConflict={() => {
              refresh();
              toast.show({
                title: 'Your edit wasn’t saved',
                description: 'A teammate changed this comment first. This is the latest version.',
                tone: 'warning',
              });
            }}
            onProperties={(c, m) => setProperties({ conversationId: c.id, messageId: m.id })}
          />
        )}
        <section className="te__view" aria-label="Task">
          <TaskBar
            task={task}
            number={review.tasks.indexOf(task) + 1}
            entity={diagram.title}
            people={team}
            onStatus={(s) => comments.setTaskStatus(review.id, task.id, s)}
            onCopyLink={copyLink}
          />
          <DiagramView
            diagram={diagram}
            meta={{
              project: review.name,
              organization: 'Vitech',
              date: formatYmd(task.createdAt.slice(0, 10)),
            }}
            counts={counts}
            shownIds={shownIds}
            selectedId={selectedId}
            onSelect={selectEntity}
            commenting={commenting}
            onCommenting={setCommenting}
            canComment={review.reviewState === 'Accepting Comments'}
            markers={markers}
            onMarkers={setMarkers}
            wide={wide}
            onWide={setWide}
          />
        </section>
      </div>
      <CommentProperties
        review={review}
        task={task}
        conversation={propsConversation}
        message={propsMessage}
        onClose={() => setProperties(null)}
      />
    </AppLayout>
  );
}
