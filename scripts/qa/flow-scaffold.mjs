// Click-through for the scaffold: routes, seed hook, new draft, placeholders, 404, demo panel.
// Usage: node scripts/qa/flow-scaffold.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const fail = (s) => {
  console.error('✗', s);
  process.exitCode = 1;
};

await page.goto(base + '/');
await page.evaluate(() => window.__app.seed('default'));
await page.reload();
await page.getByRole('heading', { name: 'Reviews' }).waitFor();
const items = await page.getByRole('listitem').count();
items === 2 ? step('home lists 2 seeded reviews') : fail(`expected 2 reviews, got ${items}`);

await page.getByRole('link', { name: 'Lunar Lander Avionics PDR' }).click();
await page.waitForURL('**/reviews/rev-82');
step('published review opens details');
await page.getByRole('link', { name: 'Tasks' }).click();
await page.getByRole('link', { name: /Review flight computer redundancy/ }).click();
await page.getByRole('heading', { name: 'Task Execution' }).waitFor();
step('details → tasks → task execution placeholder');

await page.goto(base + '/');
await page.getByRole('link', { name: 'New review' }).click();
await page.waitForURL('**/reviews/rev-84/builder');
step('new review creates draft rev-84 and opens builder');
for (const [link, title] of [
  ['Lens', 'Lens builder'],
  ['Digital Review Package', 'Digital Review Package builder'],
  ['Tasks', 'Task List builder'],
]) {
  await page.getByRole('link', { name: new RegExp(`^${link} (Start|Edit)`) }).click();
  await page.getByRole('heading', { name: title }).waitFor();
  await page.getByRole('link', { name: 'Back to Review Details' }).click();
}
step('builder placeholders reachable and back');

await page.goto(base + '/reviews/rev-84/builder/nope');
await page.getByRole('heading', { name: 'Page not found' }).waitFor();
await page.goto(base + '/does-not-exist');
await page.getByRole('heading', { name: 'Page not found' }).waitFor();
step('404 for unknown builder section and route');

await page.getByText('Demo', { exact: true }).click();
await page.getByLabel('Data state').selectOption('empty');
await page.getByRole('button', { name: 'Load state' }).click();
await page.getByRole('heading', { name: 'No reviews yet' }).waitFor();
step('demo panel loads empty state');
await page.getByRole('button', { name: 'Reset demo' }).click();
await page.getByRole('link', { name: 'Thermal Control System CDR' }).waitFor();
step('reset demo restores default state');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
