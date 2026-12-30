// Comment text as plain data (never HTML), so it is safe to store and render.
// Doc:    [{ type: 'p', c: [inline] } | { type: 'ul' | 'ol', items: [[inline]] }]
// Inline: { text, b?, i?, u? } | { mention: personId } | { ref: commentCode }
import { personById } from './storage.js';

const isToken = (n) => n.mention || n.ref;

/** Seed shorthand: 'Hi {@john}, see {#LLA-1-T-1-C-2}. **Bold**' → one paragraph per line. */
export function parseDoc(text) {
  return text.split('\n').map((line) => ({
    type: 'p',
    c: line
      .split(/(\{[@#][^}]+\}|\*\*[^*]+\*\*)/)
      .filter(Boolean)
      .map((s) => {
        if (s.startsWith('{@')) return { mention: s.slice(2, -1) };
        if (s.startsWith('{#')) return { ref: s.slice(2, -1) };
        if (s.startsWith('**')) return { text: s.slice(2, -2), b: true };
        return { text: s };
      }),
  }));
}

const inlines = (doc) => doc.flatMap((b) => (b.type === 'p' ? b.c : b.items.flat()));

export const mentionsIn = (doc) => [
  ...new Set(
    inlines(doc)
      .filter((n) => n.mention)
      .map((n) => n.mention),
  ),
];
export const refsIn = (doc) => [
  ...new Set(
    inlines(doc)
      .filter((n) => n.ref)
      .map((n) => n.ref),
  ),
];

const inlineText = (n) =>
  n.mention ? `@${personById(n.mention)?.name || 'Unknown'}` : n.ref ? `#${n.ref}` : n.text;

/** Single line of plain text (search, menus, accessible names). */
export const plainText = (doc) =>
  doc
    .flatMap((b) => (b.type === 'p' ? [b.c] : b.items))
    .map((c) => c.map(inlineText).join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

export const isEmptyDoc = (doc) => !doc || !plainText(doc);

// ---------- contentEditable ↔ doc ----------
const MARKS = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u' };

/** Read an editor element. Anything that isn't a known mark, token or list becomes text. */
export function docFromDom(root) {
  const doc = [];
  let line = null;
  const open = () => {
    if (!line) doc.push({ type: 'p', c: (line = []) });
    return line;
  };
  const push = (into, node) => {
    const last = into[into.length - 1];
    if (
      !isToken(node) &&
      last &&
      !isToken(last) &&
      ['b', 'i', 'u'].every((k) => last[k] === node[k])
    )
      last.text += node.text;
    else into.push(node);
  };
  const walk = (el, marks, target) => {
    el.childNodes.forEach((n) => {
      const into = () => target || open();
      if (n.nodeType === Node.TEXT_NODE) {
        const text = n.data.replace(/[\u00a0\n]/g, ' ');
        if (text) push(into(), { text, ...marks });
      } else if (n.nodeType !== Node.ELEMENT_NODE) {
        return;
      } else if (n.dataset.mention) push(into(), { mention: n.dataset.mention });
      else if (n.dataset.ref) push(into(), { ref: n.dataset.ref });
      else if (n.tagName === 'BR') {
        if (target) push(target, { text: ' ' });
        else if (line) line = null;
        else doc.push({ type: 'p', c: [] });
      } else if (n.tagName === 'UL' || n.tagName === 'OL') {
        line = null;
        const items = [...n.querySelectorAll('li')].map((li) => {
          const item = [];
          walk(li, marks, item);
          return item;
        });
        doc.push({ type: n.tagName.toLowerCase(), items });
      } else if (['DIV', 'P'].includes(n.tagName) && !target) {
        line = null;
        walk(n, marks, null);
        line = null;
      } else {
        const mark = MARKS[n.tagName];
        walk(n, mark ? { ...marks, [mark]: true } : marks, target);
      }
    });
  };
  walk(root, {}, null);
  const blank = (b) => b.type === 'p' && !b.c.some((n) => isToken(n) || n.text.trim());
  while (doc.length && blank(doc[0])) doc.shift();
  while (doc.length && blank(doc[doc.length - 1])) doc.pop();
  return doc;
}

/** Inline token element for the editor (a mention or a related comment). */
export function tokenElement(node) {
  const el = document.createElement('span');
  el.contentEditable = 'false';
  if (node.mention) el.dataset.mention = node.mention;
  else el.dataset.ref = node.ref;
  el.className = node.mention ? 'c-mention' : 'c-ref';
  el.textContent = inlineText(node);
  return el;
}

export function docToDom(doc) {
  const frag = document.createDocumentFragment();
  const add = (parent, list) =>
    list.forEach((n) => {
      if (isToken(n)) return parent.append(tokenElement(n));
      let node = document.createTextNode(n.text);
      for (const k of ['u', 'i', 'b'])
        if (n[k]) {
          const el = document.createElement(k);
          el.append(node);
          node = el;
        }
      parent.append(node);
    });
  doc.forEach((b) => {
    const el = document.createElement(b.type === 'p' ? 'div' : b.type);
    if (b.type === 'p') add(el, b.c);
    else
      b.items.forEach((item) => {
        const li = document.createElement('li');
        add(li, item);
        el.append(li);
      });
    if (!el.childNodes.length) el.append(document.createElement('br'));
    frag.append(el);
  });
  return frag;
}
