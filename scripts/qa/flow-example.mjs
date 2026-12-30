// Click-through for the example draft (default seed): every builder step is filled in and valid.
// Usage: node scripts/qa/flow-example.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (
  await browser.newContext({ viewport: { width: 1440, height: 1230 } })
).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const builder = `${base}/reviews/rev-83/builder`;

await page.goto(base + '/');
await page.evaluate(() => window.__app.seed('default'));

await page.goto(builder);
for (const label of ['Purpose', 'Description', 'Guidance', 'Locking Date', 'Closing Date'])
  assert(await page.getByLabel(label).inputValue(), `${label} is empty`);
await page.getByRole('link', { name: /Digital Review Package\s*Edit/ }).waitFor();
await page.getByRole('link', { name: /Tasks\s*Edit/ }).waitFor();
await page.screenshot({ path: `${out}/example-details.png` });
step('Review Details filled in; package and tasks steps show Edit');

await page.goto(builder + '/package');
await page.getByText(/· 9 items/).waitFor();
await page.getByText(/· 4 items/).waitFor();
await page.screenshot({ path: `${out}/example-package.png` });
await page.getByRole('button', { name: 'Preview Content' }).first().click();
const preview = page.getByRole('dialog', { name: 'Thermal Control System' });
await preview.waitFor();
assert((await preview.getByRole('listitem').count()) === 9, 'preview should resolve all 9 items');
step('package: two projects with content, all items resolve in the preview');

await page.goto(builder + '/tasks');
await page.getByRole('region', { name: 'Thermal design review' }).waitFor();
assert((await page.locator('.tl__task').count()) === 6, 'six tasks');
assert(
  (await page.getByRole('button', { name: /review object: none chosen/ }).count()) === 0,
  'unresolved review object',
);
await page.screenshot({ path: `${out}/example-tasks.png` });
await page.getByRole('button', { name: 'Finish' }).click();
await page.getByText('Task lists saved').waitFor();
step('tasks: two lists, six tasks, Finish validates');

await page.getByRole('button', { name: 'Publish' }).click();
const dialog = page.getByRole('dialog', { name: 'Publish this review?' });
await dialog.getByRole('button', { name: 'Publish' }).click();
await page.waitForURL('**/reviews/rev-83');
await page.goto(base + '/reviews/rev-83/tasks');
await page.getByText('Sign off the thermal test plan').waitFor();
assert((await page.getByText('Heater sizing').count()) === 2, 'one task per assignee');
step('publishes as is; tasks appear on the published task list');

await browser.close();
if (errors.length) {
  console.log('console errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('no console errors');
