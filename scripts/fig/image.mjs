// Copy the image fill of a node (by id or exact name) out of the unzipped .fig.
// Usage: node scripts/fig/image.mjs <nodeId|name> <out.png>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { msg } from './tree.mjs';
const [, , key, out] = process.argv;
const id = (g) => g && `${g.sessionID}:${g.localID}`;
const n = msg.nodeChanges.find((x) => id(x.guid) === key || x.name === key);
if (!n) throw new Error(`No node ${key}`);
const paint = (n.fillPaints || []).find((p) => p.image);
if (!paint) throw new Error(`${key} has no image fill`);
const h = paint.image.hash;
const hex = typeof h === 'string' ? h : Buffer.from(Object.values(h)).toString('hex');
const src = fileURLToPath(new URL(`../../.fig-cache/images/${hex}`, import.meta.url));
fs.copyFileSync(src, out);
console.log(`${id(n.guid)} "${n.name}" -> ${out}`);
