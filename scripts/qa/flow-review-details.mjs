// Click-through for the published Review Details (244427:59943), its cards, the task
// list and Task Execution, state changes and "Move back to draft".
// Usage: node scripts/qa/flow-review-details.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1416, height: 1024 },
  permissions: ['clipboard-read', 'clipboard-write'],
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

await page.goto(base + '/');
await page.evaluate(() => window.__app.seed('default'));

// Load with skeleton.
await page.goto(base + '/reviews/rev-82', { waitUntil: 'commit' });
await page.waitForFunction(
  () => document.querySelector('[role="status"][aria-label="Loading review"]'),
  null,
  { polling: 50 },
);
await page.getByRole('heading', { level: 1, name: 'Lunar Lander Avionics PDR' }).waitFor();
const stateSelect = page.getByRole('button', { name: /^Review state/ });
assert((await stateSelect.textContent()).includes('Accepting Comments'), 'state not shown');
assert(await page.getByText('Static', { exact: true }).isVisible(), 'type tag missing');
assert(await page.getByText(/^Locks \d\d\/\d\d\/\d{4}$/).isVisible(), 'lock chip missing');
assert(await page.getByText(/^Closes \d\d\/\d\d\/\d{4}$/).isVisible(), 'close chip missing');
step('skeleton, then header: name, Accepting Comments, Static, Locks/Closes dates');

// Sections: formatted text, collapse/expand.
const purpose = page.getByRole('button', { name: 'Purpose' });
assert((await purpose.getAttribute('aria-expanded')) === 'true', 'purpose not open');
const purposeItems = await page.locator('.disclosure').first().locator('ol li').count();
assert(purposeItems === 3, `expected 3 list items, got ${purposeItems}`);
await purpose.click();
await page.getByText('Flight computer redundancy and failover').waitFor({ state: 'detached' });
await purpose.click();
await page.getByText('Flight computer redundancy and failover').waitFor();
step('Purpose / Description / Guidance render paragraphs + numbered list; collapse and expand');

assert(await page.getByText('Lead:').isVisible(), 'lead label missing');
assert(
  /John Smith,.*Maria Vargas,.*Keiko Tanaka,.*Daisy Phillips/.test(
    await page.locator('.rd__lead').textContent(),
  ),
  'leads missing',
);
assert(
  (await page.locator('.link-card--disabled').getAttribute('aria-disabled')) === 'true',
  'workflow not disabled',
);
step('four leads listed like Figma; Workflow card disabled');

// State change persists.
await stateSelect.click();
await page.getByRole('option', { name: 'Locked' }).click();
await page.getByText('Review is now Locked').waitFor();
await page.reload();
await page.getByRole('heading', { level: 1, name: 'Lunar Lander Avionics PDR' }).waitFor();
assert(
  (await page.getByRole('button', { name: /^Review state/ }).textContent()).includes('Locked'),
  'state not saved',
);
step('state → Locked: toast, persists after reload');

// Cards → placeholders and task list → task execution.
await page.getByRole('link', { name: 'Lens' }).click();
await page.getByRole('heading', { name: 'Lens', exact: true }).waitFor();
await page.getByRole('link', { name: 'Back to Review Details' }).click();
await page.getByRole('link', { name: 'Digital Review Package' }).click();
await page.getByRole('heading', { name: 'Digital Review Package', exact: true }).waitFor();
await page.getByRole('link', { name: 'Back to Review Details' }).click();
step('Lens and Digital Review Package cards open placeholders and come back');

await page.getByRole('link', { name: 'Tasks' }).click();
await page.waitForURL('**/reviews/rev-82/tasks');
await page.getByRole('link', { name: /Review flight computer redundancy/ }).waitFor();
assert((await page.locator('.task-row').count()) === 5, 'expected 5 tasks');
for (const s of ['In progress', 'Not started', 'Complete'])
  await page.getByText(s).first().waitFor();
await page.getByRole('link', { name: /Review flight computer redundancy/ }).click();
await page.getByRole('heading', { level: 1, name: 'Review flight computer redundancy' }).waitFor();
await page.getByRole('link', { name: /Back to tasks/ }).click();
await page.getByRole('link', { name: 'Review Details' }).click();
await page.waitForURL('**/reviews/rev-82');
step('Tasks card → 5 tasks with status → Task Execution → back');

// Header buttons and menu.
await page.getByRole('button', { name: /Notifications, 2 unread/ }).click();
await page.getByText('Notifications are coming later').waitFor();
await page.getByRole('button', { name: 'More actions' }).click();
await page.getByRole('menuitem', { name: 'Copy link' }).click();
await page.getByText('Link copied').waitFor();
step('notifications toast; ⋮ → Copy link');

await page.screenshot({ path: path.join(out, 'details-1416.png') });

// Move back to draft → builder → publish again.
await page.getByRole('button', { name: 'More actions' }).click();
await page.getByRole('menuitem', { name: 'Move back to draft' }).click();
await page.waitForURL('**/reviews/rev-82/builder');
const name = page.getByRole('textbox', { name: /Review Name/ });
await name.waitFor();
assert((await name.inputValue()) === 'Lunar Lander Avionics PDR', 'draft name wrong');
await page.getByRole('button', { name: 'Publish' }).click();
await page.getByRole('dialog').getByRole('button', { name: 'Publish' }).click();
await page.waitForURL('**/reviews/rev-82');
await page.getByRole('heading', { level: 1, name: 'Lunar Lander Avionics PDR' }).waitFor();
step('Move back to draft → builder → publish again');

// Redirects, empty tasks, 404. The blank draft has no description or tasks.
await page.evaluate(() => window.__app.seed('blank'));
await page.goto(base + '/reviews/rev-83');
await page.waitForURL('**/reviews/rev-83/builder');
await page.evaluate(() =>
  window.__app.storage.reviews.update('rev-83', {
    status: 'published',
    reviewState: 'Accepting Comments',
  }),
);
await page.goto(base + '/reviews/rev-83/tasks');
await page.getByRole('heading', { name: 'No tasks yet' }).waitFor();
await page.goto(base + '/reviews/rev-83');
await page.getByText('No description added.').waitFor();
await page.goto(base + '/reviews/rev-82/nope');
await page.getByRole('heading', { name: 'Page not found' }).waitFor();
step('draft redirects to builder; empty task list; empty sections; unknown section 404');

await page.setViewportSize({ width: 768, height: 1024 });
await page.goto(base + '/reviews/rev-82');
await page.getByRole('heading', { level: 1, name: 'Lunar Lander Avionics PDR' }).waitFor();
await page.screenshot({ path: path.join(out, 'details-768.png'), fullPage: true });
step('screenshots at 1416 and 768');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
