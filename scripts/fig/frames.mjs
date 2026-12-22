// List pages, or the top-level frames on one page (incl. frames inside sections).
// Usage: node scripts/fig/frames.mjs            -> pages
//        node scripts/fig/frames.mjs <pageId>   -> frames on that page with sizes
//        node scripts/fig/frames.mjs find <text> -> frames whose name contains text
import { msg } from './tree.mjs';
const id = (g) => g && `${g.sessionID}:${g.localID}`;
const pid = (n) => id(n.parentIndex?.guid);
const nodes = msg.nodeChanges;
const [, , a, b] = process.argv;
const size = (n) => (n.size ? `${Math.round(n.size.x)}x${Math.round(n.size.y)}` : '');
const FRAMEISH = new Set(['FRAME', 'SYMBOL', 'INSTANCE', 'SECTION']);
if (!a) {
  for (const n of nodes) if (n.type === 'CANVAS') console.log(id(n.guid), JSON.stringify(n.name));
} else if (a === 'find') {
  const q = (b || '').toLowerCase();
  for (const n of nodes)
    if (FRAMEISH.has(n.type) && n.size?.x >= 320 && (n.name || '').toLowerCase().includes(q))
      console.log(n.type, id(n.guid), JSON.stringify(n.name), size(n));
} else {
  const walk = (parent, depth) => {
    for (const n of nodes) {
      if (pid(n) !== parent || !FRAMEISH.has(n.type)) continue;
      console.log('  '.repeat(depth) + n.type, id(n.guid), JSON.stringify(n.name), size(n));
      if (n.type === 'SECTION') walk(id(n.guid), depth + 1);
    }
  };
  walk(a, 0);
}
