// Click-through for Review Builder → Review Details (5624:9029) and publishing.
// Usage: node scripts/qa/flow-review-builder.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (
  await browser.newContext({ viewport: { width: 1440, height: 1000 } })
).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const ymd = (days) => {
  const d = new Date(Date.now() + days * 864e5);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

await page.goto(base + '/');
await page.evaluate(() => window.__app.seed('default'));

// Load: skeleton, then the form with the draft's name.
await page.goto(base + '/reviews/rev-83/builder', { waitUntil: 'commit' });
await page.waitForFunction(
  () => document.querySelector('[role="status"][aria-label="Loading review"]'),
  null,
  { polling: 50 },
);
const name = page.getByRole('textbox', { name: /Review Name/ });
await name.waitFor();
assert((await name.inputValue()) === 'Thermal Control System CDR', 'draft name not loaded');
assert((await page.getByText('Static Review').count()) === 1, 'type tag missing');
assert(await page.getByText('83', { exact: true }).isVisible(), 'review id missing');
step('skeleton, then draft loads (name, ID 83, Static Review)');

// Publish with missing fields: errors, focus first invalid (Lead), warning toast.
await page.getByRole('button', { name: 'Publish' }).click();
await page.getByText('Review not published').waitFor();
for (const msg of ['Choose a locking date.', 'Choose a closing date.'])
  await page.getByText(msg).waitFor();
assert(
  await page.getByLabel('Locking Date').evaluate((el) => el === document.activeElement),
  'focus not on Locking Date',
);
assert(
  (await page.getByText('Choose at least one lead.').count()) === 0,
  'lead (seeded) should be valid',
);
assert(
  (await page.getByRole('dialog').count()) === 0 || !(await page.getByRole('dialog').isVisible()),
  'dialog opened on invalid form',
);
step('Publish blocked: 2 inline date errors, focus on Locking Date, warning toast');

// Blur validation on name.
await name.fill('');
await name.blur();
await page.getByText('Enter a review name.').waitFor();
await name.fill('Thermal Control System CDR');
await page.getByText('Enter a review name.').waitFor({ state: 'detached' });
step('name: error on blur, clears when fixed');

// Lead (multi-select): add Keiko by keyboard; clearing all shows an error on blur.
const lead = page.getByRole('button', { name: /^Lead/ });
await lead.focus();
await page.keyboard.press('ArrowDown');
await page.keyboard.type('k');
await page.keyboard.press('Enter');
await page.keyboard.press('Escape');
assert((await lead.textContent()).includes('Maria Vargas, Keiko Tanaka'), 'leads not set');
await lead.click();
await page.getByRole('option', { name: 'Maria Vargas' }).click();
await page.getByRole('option', { name: 'Keiko Tanaka' }).click();
await page.keyboard.press('Escape');
await page.keyboard.press('Tab');
await page.getByText('Choose at least one lead.').waitFor();
await lead.click();
await page.getByRole('option', { name: 'Maria Vargas' }).click();
await page.getByRole('option', { name: 'Keiko Tanaka' }).click();
await page.keyboard.press('Escape');
await page.getByText('Choose at least one lead.').waitFor({ state: 'detached' });
step('leads: multi-select by keyboard and mouse; none selected → error on blur');

// Dates: closing before locking → error; fix.
await page.getByLabel('Locking Date').fill(ymd(10));
await page.getByLabel('Closing Date').fill(ymd(5));
await page.getByLabel('Closing Date').blur();
await page.getByText('Choose a date on or after the locking date.').waitFor();
await page.getByLabel('Closing Date').fill(ymd(17));
await page.getByText('Choose a date on or after the locking date.').waitFor({ state: 'detached' });
await page.getByLabel('Locking Date').fill(ymd(-3));
await page.getByLabel('Locking Date').blur();
await page.getByText('Choose today or a later date.').waitFor();
await page.getByLabel('Locking Date').fill(ymd(10));
step('dates: closing-before-locking and past-date errors, then fixed');

// Autosave + persistence across reload and step navigation.
await page
  .getByLabel('Purpose')
  .fill('Confirm the radiator sizing covers the hot-case lunar noon.');
await page.getByText('Draft saved').waitFor();
await page.reload();
await page.getByLabel('Purpose').waitFor();
assert(
  (await page.getByLabel('Purpose').inputValue()).startsWith('Confirm the radiator'),
  'purpose not saved',
);
assert(
  (await page.getByRole('button', { name: /^Lead/ }).textContent()).includes(
    'Maria Vargas, Keiko Tanaka',
  ),
  'leads not saved',
);
await page.getByLabel('Guidance').fill('One comment per issue.');
await page.getByRole('link', { name: /Digital Review Package/ }).click();
await page.getByRole('heading', { name: 'Digital Review Package builder' }).waitFor();
assert(
  (await page
    .getByRole('link', { name: /Digital Review Package/ })
    .getAttribute('aria-current')) === 'step',
  'step not current',
);
await page.getByRole('link', { name: 'Back to Review Details' }).click();
await page.getByLabel('Guidance').waitFor();
assert(
  (await page.getByLabel('Guidance').inputValue()) === 'One comment per issue.',
  'edit lost on step change',
);
step('autosave: survives reload and leaving for another step (flush on unmount)');
assert((await page.getByText(/Modified By:/).count()) === 1, 'footer missing');

// Publish: confirm dialog, Cancel, then confirm → loading → toast → published page.
await page.getByRole('button', { name: 'Publish' }).click();
const dialog = page.getByRole('dialog', { name: 'Publish this review?' });
await dialog.waitFor();
await page.keyboard.press('Escape');
await dialog.waitFor({ state: 'hidden' });
await page.getByRole('button', { name: 'Publish' }).click();
await dialog.waitFor();
await dialog.getByRole('button', { name: 'Publish' }).click();
await dialog.getByRole('button', { name: 'Publishing…' }).waitFor();
await page.waitForURL('**/reviews/rev-83');
await page.getByText('Review published').waitFor();
step('publish: confirm (Escape cancels), loading, toast, lands on /reviews/rev-83');

await page.goto(base + '/reviews/rev-83/builder');
await page.waitForURL('**/reviews/rev-83');
await page.goto(base + '/reviews/rev-83/builder/lens');
await page.waitForURL('**/reviews/rev-83');
step('published review: builder routes redirect to details');

await page.goto(base + '/reviews');
await page.getByRole('heading', { level: 2, name: /Published/ }).waitFor();
assert(
  (await page
    .getByRole('region', { name: /Published/ })
    .getByRole('link', { name: /Thermal Control System CDR/ })
    .count()) === 1 && (await page.getByRole('region', { name: /Drafts/ }).count()) === 0,
  'still listed as a draft',
);
step('home: no longer a draft (no tasks yet, so no work items)');

// New review: empty form like the Figma frame; screenshot for comparison.
await page.goto(base + '/reviews/new');
await page.waitForURL('**/reviews/rev-84/builder');
await name.waitFor();
assert((await name.inputValue()) === '', 'new review not empty');
await page.setViewportSize({ width: 1440, height: 1230 });
await page.mouse.move(0, 0);
await page.screenshot({ path: path.join(out, 'builder-1440.png') });
await page.setViewportSize({ width: 768, height: 1024 });
await page.screenshot({ path: path.join(out, 'builder-768.png'), fullPage: true });
step('new review opens empty; screenshots at 1440 and 768');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
