// A posted comment (4395:1301325, 4395:1301286): author, time, "Edited", chips, ⋮ Comment
// Options, text. In the Comments list the text is cut to two lines with an "N Replies" button.
// Props: conversation, message, isReply, me (id), canManage (review lead), closed, readOnly
// (review closed), highlight, isNew, list (bool), onOpen(), onPatch(patch), onDelete(),
// onProperties(), editing, onEdit(), onCancelEdit(), onSaveEdit(doc) → promise,
// preview (delete dialog: no actions).
import { useRef, useState } from 'react';
import Avatar from '../../../components/Avatar/Avatar.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import OptionMenu from '../../../components/Popover/OptionMenu.jsx';
import { personById } from '../../../utils/storage.js';
import { docOf, isClosed, nameOf } from '../../../utils/commentStore.js';
import { formatAgo } from '../../../utils/format.js';
import CommentChips, { Chip } from './CommentChips.jsx';
import CommentEditor from './CommentEditor.jsx';
import CommentText from './CommentText.jsx';
import { TypeIcon } from './CommentIcons.jsx';
import { typeOptions } from './commentOptions.jsx';
import { RelatePicker } from './Pickers.jsx';

export default function CommentCard({
  conversation,
  message: m,
  isReply,
  me,
  canManage,
  readOnly,
  highlight,
  isNew,
  list,
  preview,
  editing,
  onOpen,
  onPatch,
  onDelete,
  onProperties,
  onEdit,
  onCancelEdit,
  onSaveEdit,
}) {
  const [menu, setMenu] = useState(null); // null | 'options' | 'relate'
  const [saving, setSaving] = useState(false);
  const moreRef = useRef(null);
  const relateRef = useRef(null);
  const closed = isClosed(conversation);
  const mine = m.authorId === me;
  const canEdit = !readOnly && (mine || canManage);
  const replies = conversation.messages.length - 1;
  const doc = docOf(m);
  const author = personById(m.authorId);

  const closeMenu = (returnFocus) => {
    setMenu(null);
    if (returnFocus) moreRef.current?.focus();
  };

  const select = (action, el) => {
    if (action === 'relate') {
      relateRef.current = el;
      return setMenu('relate');
    }
    // The dialogs return focus to ⋮ when they close.
    closeMenu(action !== 'edit');
    ({ properties: onProperties, edit: onEdit, delete: onDelete })[action]();
  };

  return (
    <article
      className={`c-card ${highlight ? 'c-card--on' : ''} ${isNew ? 'c-card--new' : ''}`}
      aria-label={`${isReply ? 'Reply' : 'Comment'} by ${nameOf(m.authorId)}`}
      data-highlight={highlight || undefined}
      data-message={m.id}
    >
      <div className="c-head">
        <Avatar person={author} size="lg" />
        <div className="c-head__who">
          <span className="c-head__name">{author?.name}</span>
          {!editing && (
            <span className="c-head__time">
              {formatAgo(m.postedAt)}
              {m.edited && ' • Edited'}
            </span>
          )}
        </div>
        {preview ? (
          <span className="c-chip c-chip--static">
            <TypeIcon type={m.type} />
          </span>
        ) : (
          <CommentChips
            value={m}
            code={m.code}
            onChange={onPatch}
            isReply={isReply}
            types={typeOptions({
              isReply,
              resolverIds: conversation.messages[0].resolverIds,
              me,
            })}
            can={{ type: canEdit, details: canEdit && !closed }}
          />
        )}
        {!preview && !editing && (
          <Chip
            chipRef={moreRef}
            label="Comment options"
            open={menu !== null}
            className="c-more"
            onClick={() => setMenu(menu ? null : 'options')}
          >
            <Icon name="more" size={16} />
          </Chip>
        )}
      </div>

      {editing ? (
        <CommentEditor
          label="Edit comment"
          sendLabel="Save changes"
          initialDoc={doc}
          sending={saving}
          onCancel={onCancelEdit}
          onSend={async (next) => {
            setSaving(true);
            await onSaveEdit(next);
            setSaving(false);
          }}
        />
      ) : (
        <CommentText doc={doc} clamp={list || preview} />
      )}

      {list && (
        <button type="button" className="c-card__replies" onClick={onOpen}>
          {replies} {replies === 1 ? 'Reply' : 'Replies'}
          <Icon name="arrow-right" size={16} />
        </button>
      )}
      {!isReply && !preview && closed && <p className="c-card__resolved">Comment is Resolved</p>}

      {menu && (
        <OptionMenu
          anchorRef={moreRef}
          placement="bottom-start"
          heading="Comment options"
          onClose={closeMenu}
          onSelect={select}
          options={[
            { value: 'properties', label: 'View Properties' },
            {
              value: 'edit',
              label: 'Edit Comment Text',
              disabled: !mine || readOnly || closed,
            },
            { value: 'delete', label: 'Delete Comment', disabled: !canEdit },
            {
              value: 'relate',
              label: 'Relate Comment...',
              submenu: true,
              disabled: !canEdit || closed,
            },
          ]}
        />
      )}
      {menu === 'relate' && (
        <RelatePicker
          anchorRef={relateRef}
          placement="right-end"
          value={m.related}
          exclude={m.code}
          onChange={(related) => onPatch({ related })}
          onClose={closeMenu}
        />
      )}
    </article>
  );
}
