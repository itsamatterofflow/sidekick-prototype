// Click-through for Home (244424:21604): work item cards, Saved Facet, Filters, sorting,
// Save As, Reset, persistence, and the card actions.
// Usage: node scripts/qa/flow-home.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (
  await browser.newContext({ viewport: { width: 1512, height: 1133 } })
).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const cards = page.locator('.work-item');
const count = page.locator('.home__count');
const expectCount = async (n) => {
  await page.waitForFunction((n) => document.querySelectorAll('.work-item').length === n, n);
  assert((await count.textContent()) === `Showing ${n} of ${n} work items`, `count text for ${n}`);
};

await page.goto(base + '/');
await page.evaluate(() => {
  localStorage.clear();
  window.__app.seed('default');
});
await page.reload();
await cards.first().waitFor();
await expectCount(9);
assert(
  (await page.locator('.work-item', { hasText: 'Go to Conversation' }).count()) === 4,
  '4 comment cards',
);
assert(
  (await page.locator('.work-item', { hasText: 'Open Task' }).count()) === 5,
  '5 review cards',
);
const first = await cards.first().locator('h2').textContent();
step(`9 work items (5 review, 4 comment); "Showing 9 of 9"; first: ${first}`);

// Saved Facet → Assigned to me (keyboard).
const facet = page.getByRole('button', { name: /^Saved facet/ });
await facet.focus();
await page.keyboard.press('ArrowDown');
await page.keyboard.type('as');
await page.keyboard.press('Enter');
await expectCount(4);
step('Saved Facet → Assigned to me (keyboard): 4 items');

// Filters (multi) → In progress; badge shows 1.
await page.getByRole('button', { name: /^Filters/ }).click();
await page.getByRole('option', { name: 'In progress' }).click();
await page.keyboard.press('Escape');
await expectCount(3);
assert((await page.locator('.home-filters__count').textContent()) === '1', 'filter badge');
step('Filters → In progress: 3 items, badge 1');

// Sort direction flips the order.
const before = await cards.first().locator('h2').textContent();
await page.getByRole('button', { name: /^Sort by Review: ascending/ }).click();
await page.getByRole('button', { name: /^Sort by Review: descending/ }).waitFor();
const after = await cards.first().locator('h2').textContent();
assert(before !== after, 'sort direction did not change order');
step(`sort direction flips order (${before} → ${after})`);

// Save As: validation, then save.
await page.getByRole('button', { name: 'Save As' }).click();
const dialog = page.getByRole('dialog', { name: 'Save this view' });
await dialog.waitFor();
assert(
  await page.getByLabel('Facet name').evaluate((el) => el === document.activeElement),
  'dialog did not focus the name field',
);
await dialog.getByRole('button', { name: 'Save' }).click();
await page.getByText('Enter a name for this facet.').waitFor();
await page.getByLabel('Facet name').fill('Assigned to me');
await page.keyboard.press('Enter');
await page.getByText('A facet with this name already exists.').waitFor();
await page.getByLabel('Facet name').fill('My open work');
await page.keyboard.press('Enter');
await page.getByText('Saved “My open work”').waitFor();
await dialog.waitFor({ state: 'hidden' });
step('Save As: empty and duplicate names rejected; "My open work" saved');

// Reset, then pick the saved facet; view persists across reload.
await page.getByRole('button', { name: 'Reset' }).click();
await expectCount(9);
await facet.click();
await page.getByRole('option', { name: 'My open work' }).click();
await expectCount(3);
await page.reload();
await cards.first().waitFor();
await expectCount(3);
step('Reset → 9; saved facet → 3; view persists after reload');
await page.getByRole('button', { name: 'Reset' }).click();
await expectCount(9);

// Card actions.
await page.getByRole('link', { name: 'Go to Conversation: Resolve LLA-1-T-3-C-2' }).click();
await page.getByRole('heading', { name: 'Conversation', exact: true }).waitFor();
await page.goto(base + '/');
await page.getByRole('link', { name: 'Open Task: Review flight computer redundancy' }).click();
await page.getByRole('heading', { level: 1, name: 'Review flight computer redundancy' }).waitFor();
await page.goto(base + '/');
await page
  .locator('.work-item', { hasText: 'Review regulator sizing' })
  .getByRole('link', { name: 'Propulsion Feed System CDR' })
  .click();
await page.getByRole('heading', { level: 1, name: 'Propulsion Feed System CDR' }).waitFor();
step('card actions: Go to Conversation, Open Task, review link');

// ☰ navigation: All Reviews and New review.
await page.goto(base + '/');
await cards.first().waitFor();
const menu = page.getByRole('button', { name: 'Open navigation' });
await menu.click();
const drawer = page.getByRole('dialog', { name: 'Navigation' });
await drawer.waitFor();
assert(
  (await drawer.getByRole('link', { name: 'Home' }).getAttribute('aria-current')) === 'page',
  'Home not marked current',
);
await page.keyboard.press('Escape');
await drawer.waitFor({ state: 'hidden' });
assert(await menu.evaluate((el) => el === document.activeElement), 'focus not returned to ☰');
await menu.click();
await drawer.getByRole('link', { name: 'All Reviews' }).click();
await page.waitForURL('**/reviews');
await drawer.waitFor({ state: 'hidden' });
await page.getByRole('heading', { level: 1, name: 'All Reviews' }).waitFor();
await page.getByRole('heading', { level: 2, name: /Drafts/ }).waitFor();
assert(
  (await page
    .getByRole('region', { name: /Drafts/ })
    .getByRole('link', { name: /Thermal Control System CDR/ })
    .count()) === 1,
  'draft missing',
);
assert(
  (await page
    .getByRole('region', { name: /Published/ })
    .getByRole('listitem')
    .count()) === 2,
  'published count',
);
step('☰ opens navigation (Escape closes, focus returns); All Reviews lists 1 draft + 2 published');
await page.locator('.page-header').getByRole('link', { name: 'New review' }).click();
await page.waitForURL(/\/reviews\/rev-\d+\/builder$/);
await page.getByRole('textbox', { name: /Review Name/ }).waitFor();
await page.goto(base + '/');
await menu.click();
await drawer.getByRole('link', { name: 'New review' }).click();
await page.waitForURL(/\/reviews\/rev-\d+\/builder$/);
step('New review from All Reviews and from the ☰ panel opens the builder');

// Empty state.
await page.goto(base + '/');
await page.evaluate(() => window.__app.seed('empty'));
await page.reload();
await page.getByRole('heading', { name: 'No work items yet' }).waitFor();
step('empty state');

await page.evaluate(() => window.__app.seed('default'));
await page.reload();
await cards.first().waitFor();
await page.mouse.move(0, 0);
await page.screenshot({ path: path.join(out, 'home-1512.png') });
await page.setViewportSize({ width: 768, height: 1024 });
await page.screenshot({ path: path.join(out, 'home-768.png'), fullPage: true });
step('screenshots at 1512 and 768');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
