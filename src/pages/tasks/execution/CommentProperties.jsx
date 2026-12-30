// "View Properties" drawer on the right (4395:1301392). Native <dialog>: focus trap, Escape
// and focus return come from the browser. Props: review, task, conversation, message (null =
// closed), onClose().
import { useEffect, useRef } from 'react';
import Icon from '../../../components/Icon/Icon.jsx';
import { docOf, nameOf } from '../../../utils/commentStore.js';
import { mentionsIn } from '../../../utils/richDoc.js';
import { formatStamp } from '../../../utils/format.js';
import { entityLabel } from '../../../seed/diagrams.js';
import { PriorityIcon, TypeIcon } from './CommentIcons.jsx';
import { priorityLabel, typeLabel } from './commentOptions.jsx';

const names = (ids) => ids.map(nameOf).join(', ') || 'None';

export default function CommentProperties({ review, task, conversation, message: m, onClose }) {
  const ref = useRef(null);
  const open = Boolean(m);

  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const isReply = m && conversation.messages[0].id !== m.id;
  const tag = (text) => <span className="c-ref"># {text}</span>;
  const box = (icon, text) => (
    <span className="c-props__box">
      {icon}
      {text}
    </span>
  );
  const stamp = (id, at) => (
    <span>
      {nameOf(id)} <span className="c-props__stamp">{formatStamp(at)}</span>
    </span>
  );
  const entity = m && entityLabel(task, conversation.entityId);
  const rows = m
    ? [
        ['Review', tag(`${review.code}-${review.number}`)],
        ['Task', tag(task.code)],
        ['Review Object', task.fileName ? tag(task.fileName) : 'None'],
        ['Data Object', entity ? tag(entity) : 'None'],
        ['Comment Type', box(<TypeIcon type={m.type} />, typeLabel(m.type))],
        ...(isReply
          ? []
          : [
              [
                'Priority',
                box(
                  <PriorityIcon level={m.priority} />,
                  m.priority === 'none' ? 'None' : priorityLabel(m.priority),
                ),
              ],
              ['Resolver', box(<Icon name="person" size={16} />, names(m.resolverIds))],
            ]),
        ['Mentioned', box(<Icon name="at" size={16} />, names(mentionsIn(docOf(m))))],
        [
          'Related',
          m.related.length ? <span>{m.related.map((c) => `#${c}`).join(', ')}</span> : 'None',
        ],
        ['Modified by', stamp(m.modifiedBy, m.modifiedAt)],
        ['Created by', stamp(m.authorId, m.postedAt)],
      ]
    : [];

  return (
    // Backdrop click closes; keyboard users have Escape and the back button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className="c-props"
      aria-labelledby="c-props-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {m && (
        <div className="c-props__panel">
          <header className="c-props__head">
            <button
              type="button"
              className="c-panel__back"
              aria-label="Close properties"
              onClick={onClose}
            >
              <Icon name="chevron-left" size={16} />
            </button>
            <h2 id="c-props-title">Properties of #{m.code}</h2>
          </header>
          <dl className="c-props__rows">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </dialog>
  );
}
