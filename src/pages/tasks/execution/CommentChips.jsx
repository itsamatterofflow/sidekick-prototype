// Chips in a comment header: related comments, resolver, priority, comment type. Replies show
// only the type. Used by posted cards and by the composer.
// Props: value { type, priority, resolverIds, related }, onChange(patch), isReply, types
// (options for the type menu), code (this comment, left out of Relate), can { type, details }
// (which chips open; others are read-only), placement (menus).
import { useRef, useState } from 'react';
import Avatar from '../../../components/Avatar/Avatar.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import OptionMenu from '../../../components/Popover/OptionMenu.jsx';
import { personById } from '../../../utils/storage.js';
import { nameOf } from '../../../utils/commentStore.js';
import { PriorityIcon, TypeIcon } from './CommentIcons.jsx';
import { PRIORITIES, priorityLabel, typeLabel } from './commentOptions.jsx';
import { RelatePicker, ResolverPicker } from './Pickers.jsx';

export function Chip({
  label,
  open,
  enabled = true,
  round,
  popup = 'menu',
  chipRef,
  children,
  ...rest
}) {
  return (
    <button
      ref={chipRef}
      type="button"
      className={`c-chip ${round ? 'c-chip--round' : ''}`}
      aria-label={label}
      title={label}
      aria-haspopup={popup}
      aria-expanded={open}
      disabled={!enabled}
      {...rest}
    >
      {children}
    </button>
  );
}

export default function CommentChips({
  value,
  onChange,
  isReply,
  types,
  code,
  can = { type: true, details: true },
  placement = 'bottom-end',
}) {
  const [open, setOpen] = useState(null);
  const relatedRef = useRef(null);
  const resolverRef = useRef(null);
  const priorityRef = useRef(null);
  const typeRef = useRef(null);

  const close = (returnFocus) => {
    const ref = {
      related: relatedRef,
      resolver: resolverRef,
      priority: priorityRef,
      type: typeRef,
    };
    if (returnFocus) ref[open]?.current?.focus();
    setOpen(null);
  };
  const chip = (key) => ({
    open: open === key,
    onClick: () => setOpen(open === key ? null : key),
  });
  const pick = (patch) => {
    onChange(patch);
    close(true);
  };

  const { type, priority, resolverIds, related } = value;
  const resolvers = resolverIds.map(nameOf).join(', ');

  return (
    <div className="c-chips">
      {!isReply && (
        <>
          <Chip
            {...chip('related')}
            chipRef={relatedRef}
            popup="dialog"
            enabled={can.details}
            label={`Related comments: ${related.length || 'none'}`}
          >
            <Icon name={related.length ? 'comment-link' : 'link'} size={16} />
          </Chip>
          <Chip
            {...chip('resolver')}
            chipRef={resolverRef}
            popup="dialog"
            enabled={can.details}
            round={resolverIds.length > 0}
            label={`Resolver: ${resolvers || 'none'}`}
          >
            {resolverIds.length ? (
              <>
                <Avatar person={personById(resolverIds[0])} />
                {resolverIds.length > 1 && (
                  <span className="c-chip__more">+{resolverIds.length - 1}</span>
                )}
              </>
            ) : (
              <Icon name="person" size={16} />
            )}
          </Chip>
          <Chip
            {...chip('priority')}
            chipRef={priorityRef}
            enabled={can.details}
            label={`Priority: ${priorityLabel(priority)}`}
          >
            <PriorityIcon level={priority} />
          </Chip>
        </>
      )}
      <Chip
        {...chip('type')}
        chipRef={typeRef}
        enabled={can.type}
        label={`Comment type: ${typeLabel(type)}`}
      >
        <TypeIcon type={type} />
      </Chip>

      {open === 'related' && (
        <RelatePicker
          anchorRef={relatedRef}
          placement={placement}
          value={related}
          exclude={code}
          onChange={(v) => onChange({ related: v })}
          onClose={close}
        />
      )}
      {open === 'resolver' && (
        <ResolverPicker
          anchorRef={resolverRef}
          placement={placement}
          value={resolverIds}
          onChange={(v) => onChange({ resolverIds: v })}
          onClose={close}
        />
      )}
      {open === 'priority' && (
        <OptionMenu
          anchorRef={priorityRef}
          placement={placement}
          heading="Priority"
          value={priority}
          options={PRIORITIES}
          onSelect={(v) => pick({ priority: v })}
          onClose={close}
        />
      )}
      {open === 'type' && (
        <OptionMenu
          anchorRef={typeRef}
          placement={placement}
          heading="Comment type"
          value={type}
          options={types}
          onSelect={(v) => pick({ type: v })}
          onClose={close}
        />
      )}
    </div>
  );
}
