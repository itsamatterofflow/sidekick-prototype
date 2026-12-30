// Rich text field + toolbar for comments (4395:1301282, 5503:451330, 4395:1301352): bold,
// italic, underline, bulleted and numbered lists; "@" mentions a team member; "#" relates a
// comment. Send turns blue once there is text; ⌘/Ctrl+Enter also sends.
// Props: initialDoc, onDocChange(doc), onSend(doc), onCancel(), sending, sendLabel, label.
import { useEffect, useId, useRef, useState } from 'react';
import Avatar from '../../../components/Avatar/Avatar.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import Popover from '../../../components/Popover/Popover.jsx';
import { people } from '../../../utils/storage.js';
import { comments } from '../../../utils/commentStore.js';
import { docFromDom, docToDom, isEmptyDoc, tokenElement } from '../../../utils/richDoc.js';

const FORMATS = [
  { cmd: 'bold', icon: 'bold', label: 'Bold' },
  { cmd: 'italic', icon: 'italic', label: 'Italic' },
  { cmd: 'underline', icon: 'underline', label: 'Underline' },
  { cmd: 'insertUnorderedList', icon: 'bullets', label: 'Bulleted list' },
  { cmd: 'insertOrderedList', icon: 'numbers', label: 'Numbered list' },
];

// "@jo" or "#LLA" right before the caret → { kind, query, node, start, end }.
function readTrigger(root) {
  const sel = window.getSelection();
  const node = sel.anchorNode;
  if (!sel.isCollapsed || node?.nodeType !== Node.TEXT_NODE || !root.contains(node)) return null;
  const m = node.data.slice(0, sel.anchorOffset).match(/(?:^|[\s\u00a0])([@#])([^@#]{0,30})$/);
  if (!m) return null;
  const end = sel.anchorOffset;
  return { kind: m[1], query: m[2].toLowerCase(), node, start: end - m[2].length - 1, end };
}

function suggestionsFor(t) {
  if (!t) return [];
  if (t.kind === '@')
    return people()
      .filter((p) => p.name.toLowerCase().includes(t.query))
      .map((p) => ({ key: p.id, person: p, token: { mention: p.id } }));
  return comments
    .all()
    .filter((c) => `${c.code} ${c.text}`.toLowerCase().includes(t.query))
    .slice(0, 5)
    .map((c) => ({ key: c.code, comment: c, token: { ref: c.code } }));
}

export default function CommentEditor({
  initialDoc,
  onDocChange,
  onSend,
  onCancel,
  sending = false,
  sendLabel = 'Send comment',
  label = 'Comment',
}) {
  const ref = useRef(null);
  const initial = useRef(initialDoc);
  const listId = useId();
  const [empty, setEmpty] = useState(isEmptyDoc(initialDoc));
  const [active, setActive] = useState([]);
  const [trigger, setTrigger] = useState(null);
  const [index, setIndex] = useState(0);
  const options = suggestionsFor(trigger);
  const showList = options.length > 0;

  // The browser owns the editable content; React only fills it once.
  useEffect(() => {
    const el = ref.current;
    el.replaceChildren(...(initial.current?.length ? [docToDom(initial.current)] : []));
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
  }, []);

  useEffect(() => {
    const onSelection = () => {
      if (!ref.current?.contains(window.getSelection().anchorNode)) return;
      setActive(FORMATS.filter((f) => document.queryCommandState(f.cmd)).map((f) => f.cmd));
    };
    document.addEventListener('selectionchange', onSelection);
    return () => document.removeEventListener('selectionchange', onSelection);
  }, []);

  const sync = () => {
    const doc = docFromDom(ref.current);
    setEmpty(isEmptyDoc(doc));
    onDocChange?.(doc);
    setTrigger(readTrigger(ref.current));
    setIndex(0);
  };

  const format = (cmd) => {
    ref.current.focus();
    document.execCommand('styleWithCSS', false, false);
    document.execCommand(cmd);
    sync();
  };

  const insert = (option) => {
    const range = document.createRange();
    range.setStart(trigger.node, trigger.start);
    range.setEnd(trigger.node, trigger.end);
    range.deleteContents();
    const space = document.createTextNode('\u00a0');
    range.insertNode(space);
    range.insertNode(tokenElement(option.token));
    range.setStart(space, 1);
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    sync();
    setTrigger(null);
  };

  const send = () => {
    const doc = docFromDom(ref.current);
    if (!sending && !isEmptyDoc(doc)) onSend(doc);
  };

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;
    if (showList) {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (step) {
        e.preventDefault();
        return setIndex((index + step + options.length) % options.length);
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        return insert(options[index]);
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        return setTrigger(null);
      }
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      send();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (empty) onCancel();
    }
  };

  return (
    <>
      <div
        ref={ref}
        className="c-text c-editor__field"
        contentEditable={!sending}
        suppressContentEditableWarning
        role="textbox"
        tabIndex={0}
        aria-multiline="true"
        aria-label={label}
        aria-autocomplete="list"
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={showList ? `${listId}-${index}` : undefined}
        data-empty={empty || undefined}
        onInput={sync}
        onKeyDown={onKeyDown}
        onClick={() => setTrigger(readTrigger(ref.current))}
        onBlur={() => setTrigger(null)}
        onPaste={(e) => {
          // Plain text only, so nothing unexpected gets into a comment.
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
        onDrop={(e) => e.preventDefault()}
      />
      <div className="c-editor__bar">
        <div className="c-editor__formats" role="group" aria-label="Formatting">
          {FORMATS.map((f) => (
            <button
              key={f.cmd}
              type="button"
              className="c-editor__format"
              aria-label={f.label}
              title={f.label}
              aria-pressed={active.includes(f.cmd)}
              onMouseDown={(e) => e.preventDefault()} // keep the text selection
              onClick={() => format(f.cmd)}
            >
              <Icon name={f.icon} size={20} />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="c-round c-round--cancel"
          aria-label="Cancel"
          title="Cancel"
          disabled={sending}
          onClick={onCancel}
        >
          <Icon name="dismiss" size={20} />
        </button>
        <button
          type="button"
          className="c-round c-round--send"
          aria-label={sending ? 'Sending' : sendLabel}
          title={sendLabel}
          aria-busy={sending || undefined}
          disabled={empty || sending}
          onClick={send}
        >
          {sending ? (
            <span className="btn__spinner" aria-hidden="true" />
          ) : (
            <Icon name="arrow-up" size={20} />
          )}
        </button>
      </div>

      {showList && (
        <Popover
          anchorRef={ref}
          placement="top-start"
          onClose={() => setTrigger(null)}
          heading={trigger.kind === '@' ? 'Mention a team member' : 'Relate a comment'}
          className="popover--wide"
        >
          <div
            role="listbox"
            id={listId}
            aria-label={trigger.kind === '@' ? 'Team members' : 'Comments'}
          >
            {options.map((o, i) => (
              // Focus stays in the text field; it handles the keys.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <div
                key={o.key}
                id={`${listId}-${i}`}
                role="option"
                tabIndex={-1}
                aria-selected={i === index}
                className={`popover__item ${i === index ? 'popover__item--active' : ''} ${o.comment ? 'popover__item--comment' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insert(o)}
              >
                {o.person ? (
                  <>
                    <Avatar person={o.person} />
                    <span className="popover__label">{o.person.name}</span>
                  </>
                ) : (
                  <>
                    <span className="popover__code">{o.comment.code}</span>
                    <span className="popover__label">{o.comment.text}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </Popover>
      )}
    </>
  );
}
