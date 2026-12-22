// Figma: Home work item cards (244424:21604): "MRT" (review task: description, due date,
// comments resolved, Open Task) and "CRT" (comment resolution: originating comment,
// Go to Conversation). Props: item (task + review), assignee, author (comment author).
import { Link } from 'react-router';
import Button from '../Button/Button.jsx';
import Icon from '../Icon/Icon.jsx';
import Tag from '../Tag/Tag.jsx';
import { formatPosted, formatYmd } from '../../utils/format.js';
import './WorkItemCard.css';

const STATUS_ICON = {
  'In progress': 'in-progress',
  'Not started': 'circle',
  Complete: 'check-circle',
};

export default function WorkItemCard({ item, assignee, author }) {
  const isComment = item.type === 'comment';
  const titleId = `wi-${item.key.replace('/', '-')}`;
  return (
    <article className="work-item" aria-labelledby={titleId}>
      <header className="work-item__head">
        <Icon
          name={isComment ? 'comment-task' : 'review-task'}
          size={24}
          className="work-item__type"
        />
        <div className="work-item__heading">
          <h2 className="work-item__title" id={titleId}>
            {item.title}
          </h2>
          <p className="work-item__sub">
            <span>{item.code}</span>
            <span aria-hidden="true">·</span>
            <Link to={`/reviews/${item.review.id}`} className="work-item__review">
              <Icon name="document" size={14} />
              {item.review.name}
            </Link>
          </p>
        </div>
        <div className="work-item__badges">
          <Tag tone="outline" icon={STATUS_ICON[item.status] || 'circle'}>
            {item.status}
          </Tag>
          {!isComment && item.comments && (
            <span
              className="tag tag--primary tag--sm"
              aria-label={`${item.comments.resolved} of ${item.comments.total} comments resolved`}
            >
              <Icon name="comments" size={16} />
              {item.comments.resolved} / {item.comments.total}
            </span>
          )}
          {item.notifications > 0 && (
            <span
              className="tag tag--sm work-item__alerts"
              aria-label={`${item.notifications} notifications`}
            >
              <Icon name="alert" size={16} />
              {item.notifications}
            </span>
          )}
        </div>
      </header>

      {isComment ? (
        <div className="work-item__comment">
          <p className="work-item__comment-meta">
            <span>
              Originating Comment from <strong>{author?.name || 'a reviewer'}</strong>
            </span>
            <span className="work-item__posted">{formatPosted(item.comment.postedAt)}</span>
          </p>
          <p className="work-item__text work-item__text--one">{item.comment.text}</p>
        </div>
      ) : (
        <p className="work-item__text work-item__text--three">{item.description}</p>
      )}

      <footer className="work-item__foot">
        <div className="work-item__chips">
          {assignee && (
            <Tag tone="outline" icon="person-filled">
              <span className="visually-hidden">Assigned to </span>
              {assignee.name}
            </Tag>
          )}
          <Tag tone="outline" icon="file">
            <span className="visually-hidden">File </span>
            {item.fileName}
          </Tag>
          {!isComment && item.dueDate && (
            <Tag tone="outline" icon="calendar">
              <span className="visually-hidden">Due </span>
              {formatYmd(item.dueDate)}
            </Tag>
          )}
        </div>
        <Button
          as={Link}
          to={
            isComment
              ? `/conversations/${item.review.id}/${item.id}`
              : `/reviews/${item.review.id}/tasks/${item.id}`
          }
          variant="tertiary"
          iconAfter="arrow-right"
          aria-label={`${isComment ? 'Go to Conversation' : 'Open Task'}: ${item.title}`}
        >
          {isComment ? 'Go to Conversation' : 'Open Task'}
        </Button>
      </footer>
    </article>
  );
}
