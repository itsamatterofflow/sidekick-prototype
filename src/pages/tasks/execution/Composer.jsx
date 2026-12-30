// Footer of the Conversation panel (4395:1301282, 4395:1301244): "Add a comment", then the
// open composer with your name, chips and editor. New conversations also show which diagram
// entity the comment is about (not in Figma; the selected node shows it on the diagram).
// Props: isNew, me (person), types, entity (label), onClearEntity(), draft { doc, fields },
// onDraft(draft), onPost(fields) → promise, onCancel().
import { useState } from 'react';
import Avatar from '../../../components/Avatar/Avatar.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import CommentChips from './CommentChips.jsx';
import CommentEditor from './CommentEditor.jsx';

const EMPTY = { type: 'standard', priority: 'none', resolverIds: [], related: [] };

export default function Composer({
  isNew,
  me,
  types,
  entity,
  onClearEntity,
  draft,
  onDraft,
  onPost,
  onCancel,
}) {
  const [open, setOpen] = useState(isNew || Boolean(draft));
  const [fields, setFields] = useState(draft?.fields || EMPTY);
  const [doc, setDoc] = useState(draft?.doc || []);
  const [sending, setSending] = useState(false);

  const reset = () => {
    onDraft(null);
    setFields(EMPTY);
    setDoc([]);
    setOpen(false);
  };

  if (!open)
    return (
      <button type="button" className="c-composer__closed" onClick={() => setOpen(true)}>
        Add a comment
      </button>
    );

  const change = (patch) => {
    const next = { ...fields, ...patch };
    setFields(next);
    onDraft({ doc, fields: next });
  };

  return (
    <section className="c-composer" aria-label={isNew ? 'New comment' : 'Reply'}>
      <div className="c-head">
        <Avatar person={me} size="lg" />
        <span className="c-head__name">{me.name}</span>
        <CommentChips
          value={fields}
          onChange={change}
          isReply={!isNew}
          types={types}
          placement="top-start"
        />
      </div>
      {isNew && entity && (
        <p className="c-composer__entity">
          <span className="visually-hidden">Commenting on </span>
          <span className="c-ref"># {entity}</span>
          <button type="button" aria-label={`Don’t link to ${entity}`} onClick={onClearEntity}>
            <Icon name="dismiss" size={12} />
          </button>
        </p>
      )}
      <CommentEditor
        label={isNew ? 'New comment' : 'Reply'}
        initialDoc={doc}
        sending={sending}
        onDocChange={(next) => {
          setDoc(next);
          onDraft({ doc: next, fields });
        }}
        onSend={async (final) => {
          setSending(true);
          await onPost({ ...fields, doc: final });
          setSending(false);
          reset();
        }}
        onCancel={() => {
          reset();
          onCancel();
        }}
      />
    </section>
  );
}
