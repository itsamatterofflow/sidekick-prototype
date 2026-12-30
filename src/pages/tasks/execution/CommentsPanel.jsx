// Left panel of the task page. Without a conversation: "Comments" list with Add a Comment
// (4395:1301286). With one: "Conversation" with its messages, composer, and, once a decision
// closes it, "Not accepting comments" + Resolution Approval (4395:1301261).
// The blue bar shows teammates' waiting changes (5624:397759, 397713, 397728).
// Props: task, review, me (person), conversationId (id | 'new' | null), entityId, entityName,
// highlightEntity (list cards to highlight), freshIds (Set of messages under the NEW line),
// notice (string), onRefresh(), onOpen(id | 'new' | null), onClearEntity(), onPosted(id),
// onEditConflict(), onProperties(conversation, message), getDraft(id), saveDraft(id, draft).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import Dialog from '../../../components/Dialog/Dialog.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import OptionMenu from '../../../components/Popover/OptionMenu.jsx';
import { comments, isClosed } from '../../../utils/commentStore.js';
import CommentCard from './CommentCard.jsx';
import Composer from './Composer.jsx';
import { APPROVALS, typeOptions } from './commentOptions.jsx';

function Approval({ value, enabled, onChange }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const current = APPROVALS.find((o) => o.value === value);
  return (
    <>
      <button
        ref={ref}
        type="button"
        className="c-approval"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Resolution approval: ${current.label}`}
        disabled={!enabled}
        onClick={() => setOpen((o) => !o)}
      >
        {current.icon}
        {current.label}
      </button>
      {open && (
        <OptionMenu
          anchorRef={ref}
          placement="top-start"
          heading="Resolution approval"
          value={value}
          options={APPROVALS}
          onSelect={(v) => {
            onChange(v);
            setOpen(false);
            ref.current?.focus();
          }}
          onClose={(back) => {
            setOpen(false);
            if (back) ref.current?.focus();
          }}
        />
      )}
    </>
  );
}

const Notice = ({ text, onRefresh, ...rest }) => (
  <div className="c-notice" {...rest}>
    <span>{text}</span>
    <button type="button" onClick={onRefresh}>
      Refresh
      <Icon name="refresh" size={16} />
    </button>
  </div>
);

const NewLine = () => (
  <p className="c-new-line">
    <span>New</span>
  </p>
);

export default function CommentsPanel({
  task,
  review,
  me,
  conversationId,
  entityName,
  highlightEntity,
  freshIds,
  notice,
  onRefresh,
  onOpen,
  onClearEntity,
  onPosted,
  onEditConflict,
  onProperties,
  getDraft,
  saveDraft,
}) {
  const scrollRef = useRef(null);
  const titleRef = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [deleting, setDeleting] = useState(null); // { conversation, message }
  const [status, setStatus] = useState('');
  const [offscreen, setOffscreen] = useState({ up: false, down: false });

  const list = task.conversations || [];
  const isNew = conversationId === 'new';
  const conversation = list.find((c) => c.id === conversationId);
  const inList = !isNew && !conversation;
  const closed = Boolean(conversation) && isClosed(conversation);
  const reviewClosed = review.reviewState === 'Closed';
  const canStart = review.reviewState === 'Accepting Comments';
  const canManage = (review.leadIds || []).includes(me.id);
  const messageCount = conversation?.messages.length;
  const root = conversation?.messages[0];

  // Newest message in view when a conversation opens or grows.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!inList) el.scrollTop = el.scrollHeight;
  }, [inList, conversationId, messageCount]);

  // Move focus into the panel when it switches view (not on first load).
  const lastView = useRef(conversationId);
  useEffect(() => {
    if (lastView.current !== conversationId && !isNew) titleRef.current?.focus();
    lastView.current = conversationId;
  }, [conversationId, isNew]);

  // "Show More" chips: highlighted cards above or below the visible part of the list.
  const measure = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const cards = [...el.querySelectorAll('[data-highlight]')].map((c) =>
      c.getBoundingClientRect(),
    );
    const up = cards.some((c) => c.bottom < box.top + 24);
    const down = cards.some((c) => c.top > box.bottom - 24);
    setOffscreen((o) => (o.up === up && o.down === down ? o : { up, down }));
  }, []);
  const showMore = (dir) => {
    const box = scrollRef.current.getBoundingClientRect();
    const cards = [...scrollRef.current.querySelectorAll('[data-highlight]')];
    const next =
      dir === 'down'
        ? cards.find((c) => c.getBoundingClientRect().top > box.bottom - 24)
        : cards.reverse().find((c) => c.getBoundingClientRect().bottom < box.top + 24);
    next?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  useEffect(() => {
    if (inList && highlightEntity)
      scrollRef.current?.querySelector('[data-highlight]')?.scrollIntoView({ block: 'nearest' });
    measure();
  }, [inList, highlightEntity, list.length, measure]);

  const cardProps = (c, m, i) => ({
    conversation: c,
    message: m,
    isReply: i > 0,
    me: me.id,
    canManage,
    readOnly: reviewClosed,
    isNew: freshIds.has(m.id),
    onPatch: (patch) => {
      comments.patch(review.id, task.id, c.id, m.id, patch);
      if (patch.type === 'decision') setStatus('Conversation is closed.');
    },
    onProperties: () => onProperties(c, m),
    onDelete: () => setDeleting({ conversation: c, message: m }),
    onEdit: () => {
      if (inList) onOpen(c.id);
      setEditingId(m.id);
    },
  });

  const saveEdit = async (m, doc) => {
    // Whoever changed the comment first wins (5624:397741).
    if (task.incoming?.some((o) => o.messageId === m.id)) {
      setEditingId(null);
      return onEditConflict();
    }
    await comments.editText(review.id, task.id, conversation.id, m.id, doc);
    setEditingId(null);
    setStatus('Comment updated.');
  };

  const confirmDelete = () => {
    const { conversation: c, message: m } = deleting;
    const wasRoot = c.messages[0].id === m.id;
    setDeleting(null);
    comments.remove(review.id, task.id, c.id, m.id);
    setStatus('Comment deleted.');
    if (wasRoot && !inList) onOpen(null);
  };

  const firstFresh = conversation?.messages.find((m) => freshIds.has(m.id))?.id;
  const firstFreshInList = list.find((c) => freshIds.has(c.messages[0].id))?.id;

  const empty = (
    <div className="c-empty">
      <h3>There are no comments yet</h3>
      <p>The best way to solve a problem is to start a conversation.</p>
    </div>
  );

  let footer;
  if (inList)
    footer = canStart ? (
      <div className="c-panel__add">
        <Button onClick={() => onOpen('new')}>Add a Comment</Button>
      </div>
    ) : (
      <p className="c-panel__locked">
        {reviewClosed
          ? 'This review is closed. Comments are read-only.'
          : 'This review is locked. You can still reply to open comments.'}
      </p>
    );
  else if (closed)
    footer = (
      <>
        <p className="c-panel__locked">Not accepting comments.</p>
        <div className="c-panel__closed">
          <span>Conversation is Closed</span>
          <Approval
            value={conversation.approval}
            enabled={!reviewClosed && (canManage || root.authorId === me.id)}
            onChange={(v) => {
              comments.setApproval(review.id, task.id, conversation.id, v);
              setStatus(`Resolution ${v}.`);
            }}
          />
        </div>
      </>
    );
  else if (reviewClosed || (isNew && !canStart))
    footer = <p className="c-panel__locked">Not accepting comments.</p>;
  else
    footer = (
      <Composer
        key={conversationId}
        isNew={isNew}
        me={me}
        entity={entityName}
        onClearEntity={onClearEntity}
        types={typeOptions({ isReply: !isNew, resolverIds: root?.resolverIds, me: me.id })}
        draft={getDraft(conversationId)}
        onDraft={(d) => saveDraft(conversationId, d)}
        onPost={async (fields) => {
          await onPosted(fields);
          setStatus('Comment posted.');
        }}
        onCancel={() => isNew && onOpen(null)}
      />
    );

  return (
    <section className="c-panel" aria-label="Comments">
      <header className="c-panel__head">
        {!inList && (
          <button
            type="button"
            className="c-panel__back"
            aria-label="Back to comments"
            onClick={() => onOpen(null)}
          >
            <Icon name="arrow-left" size={16} />
          </button>
        )}
        <h2 ref={titleRef} tabIndex={-1}>
          {inList ? 'Comments' : 'Conversation'}
        </h2>
      </header>
      <p className="visually-hidden" role="status">
        {status}
      </p>

      <div className="c-panel__body">
        {notice && <Notice text={notice} onRefresh={onRefresh} role="status" />}
        <div
          ref={scrollRef}
          className={`c-panel__scroll ${inList ? '' : 'c-panel__scroll--conversation'}`}
          onScroll={measure}
        >
          {inList &&
            list.map((c) => (
              <div key={c.id} className="c-panel__item">
                {c.id === firstFreshInList && <NewLine />}
                <CommentCard
                  {...cardProps(c, c.messages[0], 0)}
                  list
                  isNew={c.messages.some((m) => freshIds.has(m.id))}
                  highlight={Boolean(highlightEntity) && c.entityId === highlightEntity}
                  onOpen={() => onOpen(c.id)}
                />
              </div>
            ))}
          {conversation?.messages.map((m, i) => (
            <div key={m.id} className="c-panel__item">
              {m.id === firstFresh && <NewLine />}
              <CommentCard
                {...cardProps(conversation, m, i)}
                editing={editingId === m.id}
                onCancelEdit={() => setEditingId(null)}
                onSaveEdit={(doc) => saveEdit(m, doc)}
              />
            </div>
          ))}
          {(isNew || (inList && !list.length)) && empty}
        </div>
        {inList && offscreen.up && (
          <button type="button" className="c-more-chip" onClick={() => showMore('up')}>
            Show More
            <Icon name="double-up" size={16} />
          </button>
        )}
        {inList && offscreen.down && (
          <button
            type="button"
            className="c-more-chip c-more-chip--down"
            onClick={() => showMore('down')}
          >
            Show More
            <Icon name="double-down" size={16} />
          </button>
        )}
        {notice && !inList && <Notice text={notice} onRefresh={onRefresh} />}
      </div>
      <footer className="c-panel__foot">{footer}</footer>

      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={
          deleting
            ? `Are you sure you want to delete Comment ${deleting.message.number} from Conversation ${deleting.conversation.messages[0].number}?`
            : ''
        }
        actions={
          <>
            <Button onClick={confirmDelete}>OK</Button>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
          </>
        }
      >
        {deleting && (
          <div className="c-delete">
            <p>
              {deleting.message.id === deleting.conversation.messages[0].id &&
              deleting.conversation.messages.length > 1
                ? 'This also deletes its replies. You cannot reverse this action.'
                : 'You cannot reverse this action.'}
            </p>
            <CommentCard
              conversation={deleting.conversation}
              message={deleting.message}
              isReply
              preview
            />
          </div>
        )}
      </Dialog>
    </section>
  );
}
