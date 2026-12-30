// Conversations on a task (Commenting Capabilities, page 124:16232). Stored on the task as
// `conversations` ([{ id, entityId, approval, messages }]; messages[0] is the originating
// comment). Rules from Figma: a reply marked "decision" closes the conversation, marks the
// originating comment resolved and opens the approval step.
// Changes by teammates wait in `task.incoming` until the user refreshes the panel.
import { currentUser, delay, people, reviews, tasks } from './storage.js';
import { parseDoc, plainText } from './richDoc.js';

export const docOf = (m) => m.doc || parseDoc(m.text);
export const isClosed = (c) => c.messages.some((m) => m.type === 'decision');
export const nameOf = (id) => people().find((p) => p.id === id)?.name || 'Unknown';

export const getTask = (reviewId, taskId) =>
  reviews.get(reviewId)?.tasks.find((t) => t.id === taskId) || null;

// Save a task's conversations, its counts, and the status of the Home work items that ask
// someone to resolve one of them.
function save(reviewId, taskId, fn) {
  tasks.update(reviewId, (list) => {
    const next = fn(list.find((t) => t.id === taskId));
    const convs = next.conversations;
    next.comments = { resolved: convs.filter(isClosed).length, total: convs.length };
    return list
      .map((t) => {
        if (t.id === taskId) return next;
        if (t.source?.taskId !== taskId) return t;
        const c = convs.find((x) => x.id === t.source.conversationId);
        if (!c) return null; // the comment was deleted, so there is nothing left to resolve
        if (isClosed(c)) return { ...t, status: 'Complete' };
        return t.status === 'Complete' ? { ...t, status: 'In progress' } : t;
      })
      .filter(Boolean);
  });
}

const editMessage = (convs, conversationId, messageId, fn) =>
  convs.map((c) =>
    c.id === conversationId
      ? { ...c, messages: c.messages.map((m) => (m.id === messageId ? fn(m) : m)) }
      : c,
  );

// A conversation that is no longer closed starts its next approval from "pending".
const settle = (convs) =>
  convs.map((c) => (isClosed(c) || c.approval === 'pending' ? c : { ...c, approval: 'pending' }));

function removeMessage(convs, conversationId, messageId) {
  return settle(
    convs.flatMap((c) => {
      if (c.id !== conversationId) return [c];
      if (c.messages[0].id === messageId) return [];
      return [{ ...c, messages: c.messages.filter((m) => m.id !== messageId) }];
    }),
  );
}

function newMessage(reviewId, task, authorId, fields) {
  const r = reviews.get(reviewId);
  const number = (task.commentSeq || 0) + 1;
  const now = new Date().toISOString();
  return {
    type: 'standard',
    priority: 'none',
    resolverIds: [],
    related: [],
    ...fields,
    id: `m${number}`,
    number,
    code: `${r.code}-1-T-${r.tasks.findIndex((t) => t.id === task.id) + 1}-C-${number}`,
    authorId,
    postedAt: now,
    modifiedAt: now,
    modifiedBy: authorId,
    edited: false,
  };
}

const append = (convs, conversationId, message) =>
  convs.map((c) => (c.id === conversationId ? { ...c, messages: [...c.messages, message] } : c));

export const comments = {
  /** Post a reply, or start a conversation when conversationId is null. */
  async post(reviewId, taskId, conversationId, { entityId = null, ...fields }) {
    await delay(500, 900);
    let id = conversationId;
    save(reviewId, taskId, (task) => {
      const m = newMessage(reviewId, task, currentUser().id, fields);
      const convs = task.conversations || [];
      if (!id) id = `c${m.number}`;
      return {
        ...task,
        commentSeq: m.number,
        conversations: conversationId
          ? append(convs, conversationId, m)
          : [...convs, { id, entityId, approval: 'pending', messages: [m] }],
      };
    });
    return id;
  },

  /** Type, priority, resolver or related comments. */
  patch(reviewId, taskId, conversationId, messageId, patch) {
    save(reviewId, taskId, (task) => ({
      ...task,
      conversations: settle(
        editMessage(task.conversations, conversationId, messageId, (m) => ({
          ...m,
          ...patch,
          modifiedAt: new Date().toISOString(),
          modifiedBy: currentUser().id,
        })),
      ),
    }));
  },

  async editText(reviewId, taskId, conversationId, messageId, doc) {
    await delay(400, 700);
    comments.patch(reviewId, taskId, conversationId, messageId, { doc, edited: true });
  },

  remove(reviewId, taskId, conversationId, messageId) {
    save(reviewId, taskId, (task) => ({
      ...task,
      conversations: removeMessage(task.conversations, conversationId, messageId),
    }));
  },

  setApproval(reviewId, taskId, conversationId, approval) {
    save(reviewId, taskId, (task) => ({
      ...task,
      conversations: task.conversations.map((c) =>
        c.id === conversationId ? { ...c, approval } : c,
      ),
    }));
  },

  setTaskStatus(reviewId, taskId, status) {
    tasks.update(reviewId, (list) => list.map((t) => (t.id === taskId ? { ...t, status } : t)));
  },

  /** Every comment in published reviews, for "Relate a comment". */
  all() {
    return reviews
      .list()
      .filter((r) => r.status !== 'draft')
      .flatMap((r) =>
        r.tasks.flatMap((t) =>
          (t.conversations || []).flatMap((c) =>
            c.messages.map((m) => ({
              code: m.code,
              text: plainText(docOf(m)),
              to: `/reviews/${r.id}/tasks/${t.id}?conversation=${c.id}`,
            })),
          ),
        ),
      );
  },

  /**
   * Demo only: a teammate changes something. kind: 'new' | 'edit' | 'delete' | 'conflict'
   * (changes the type of your own latest comment). Returns false if there is nothing to change.
   */
  simulate(reviewId, taskId, conversationId, kind) {
    const task = getTask(reviewId, taskId);
    if (!task) return false;
    const me = currentUser().id;
    const incoming = task.incoming || [];
    const taken = new Set(incoming.map((o) => o.messageId));
    const convs = task.conversations || [];
    const open = convs.find((c) => c.id === conversationId);
    const candidates = (open ? [open] : convs)
      .flatMap((c) => c.messages.map((m, i) => ({ c, m, i })))
      .filter(({ m }) => !taken.has(m.id))
      .reverse();
    let op;
    let seq = task.commentSeq || 0;
    if (kind === 'new') {
      const author = me === 'john' ? 'keiko' : 'john';
      const target = open && !isClosed(open) ? open : null;
      const m = newMessage(reviewId, task, author, {
        text: target
          ? '{@' + me + '} I checked this against the latest model and it still applies.'
          : 'The name here doesn’t match the parts list. Which one should we keep?',
        type: target ? 'standard' : 'question',
      });
      seq = m.number;
      op = { kind, conversationId: target?.id || null, messageId: m.id, message: m };
    } else {
      const hit = candidates.find(({ m, i }) => {
        if (kind === 'conflict') return m.authorId === me && m.type !== 'decision';
        if (kind === 'delete') return m.authorId !== me && i > 0;
        return m.authorId !== me;
      });
      if (!hit) return false;
      const by = hit.m.authorId === me ? 'john' : hit.m.authorId;
      op = { kind, conversationId: hit.c.id, messageId: hit.m.id, by };
      if (kind === 'conflict')
        op.patch = { type: hit.m.type === 'question' ? 'standard' : 'question' };
      if (kind === 'edit') {
        const doc = docOf(hit.m);
        op.patch = {
          doc: [...doc, { type: 'p', c: [{ text: 'Update: now in the latest model.' }] }],
        };
      }
    }
    save(reviewId, taskId, (t) => ({
      ...t,
      conversations: convs,
      commentSeq: seq,
      incoming: [...incoming, op],
    }));
    return true;
  },

  /** Apply teammates' waiting changes. Returns the ops that were applied. */
  refresh(reviewId, taskId) {
    const ops = getTask(reviewId, taskId)?.incoming || [];
    if (!ops.length) return [];
    save(reviewId, taskId, (task) => {
      let convs = task.conversations || [];
      for (const op of ops) {
        if (op.kind === 'new')
          convs = op.conversationId
            ? append(convs, op.conversationId, op.message)
            : [
                ...convs,
                {
                  id: `c${op.message.number}`,
                  entityId: 'n7',
                  approval: 'pending',
                  messages: [op.message],
                },
              ];
        else if (op.kind === 'delete')
          convs = removeMessage(convs, op.conversationId, op.messageId);
        else
          convs = editMessage(convs, op.conversationId, op.messageId, (m) => ({
            ...m,
            ...op.patch,
            edited: true,
            modifiedBy: op.by,
            modifiedAt: new Date().toISOString(),
          }));
      }
      return { ...task, conversations: settle(convs), incoming: [] };
    });
    return ops;
  },
};

/** Banner text for waiting changes (Figma "if new update"). */
export function incomingLabel(ops) {
  if (!ops?.length) return '';
  if (ops.every((o) => o.kind === 'new')) return 'There are new comments';
  if (ops.every((o) => o.kind === 'delete')) return 'There are deleted comments';
  return 'Someone has made updates';
}
