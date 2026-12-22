// Click-through for the component design system (/design-system): keyboard and mouse
// behavior of Select, Menu, Dialog, Toast, Disclosure, password toggle, date field.
// Usage: node scripts/qa/flow-components.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const expect = async (cond, msg) => {
  if (!(await cond)) throw new Error(msg);
};

await page.goto(base + '/design-system');
await page.getByRole('heading', { name: 'Sidekick design system' }).waitFor();
step('catalog renders');

// Multi-select (Lead): keyboard toggles keep the menu open; Escape closes, focus returns.
const lead = page.getByRole('button', { name: /^Lead/ });
await lead.focus();
await page.keyboard.press('ArrowDown');
const list = page.getByRole('listbox');
await list.waitFor();
await expect((await list.getAttribute('aria-multiselectable')) === 'true', 'not multiselectable');
await expect(
  list.evaluate((el) => el === document.activeElement),
  'listbox not focused',
);
await page.keyboard.press('ArrowDown');
await page.keyboard.press('Enter');
await page.keyboard.type('k');
await page.keyboard.press(' ');
await expect(await list.isVisible(), 'menu closed after a toggle');
await page.keyboard.press('Escape');
await expect((await list.count()) === 0, 'Escape did not close');
await expect((await lead.textContent()).includes('John Smith, Keiko Tanaka'), 'multi value wrong');
await expect(
  lead.evaluate((el) => el === document.activeElement),
  'focus not returned',
);
await lead.click();
await page.getByRole('option', { name: 'John Smith' }).click();
await page.getByRole('option', { name: 'Daisy Phillips' }).click();
await page.mouse.click(5, 5);
await expect((await list.count()) === 0, 'outside click did not close');
await expect(
  (await lead.textContent()).includes('Keiko Tanaka, Daisy Phillips'),
  'mouse toggles wrong',
);
step('multi-select: keyboard + mouse toggles, stays open, Escape/outside closes, focus returns');

// Single select (compact review status): Enter picks and closes; typeahead; Escape.
const status = page.getByRole('button', { name: /^Review status/ });
await status.click();
await page.keyboard.press('ArrowDown');
await page.keyboard.press('Enter');
await expect((await status.textContent()).includes('Locked'), 'single pick failed');
await expect((await page.getByRole('listbox').count()) === 0, 'single select stayed open');
await status.click();
await page.keyboard.type('c');
await page.keyboard.press('Enter');
await expect((await status.textContent()).includes('Closed'), 'typeahead failed');
step('single select: Enter picks and closes, typeahead');

// Menu
await page.getByRole('button', { name: 'More actions', expanded: false }).click();
await page.getByRole('menu').waitFor();
await page.keyboard.press('ArrowDown');
await page.keyboard.press('Enter');
await page.getByRole('status').filter({ hasText: 'Duplicate' }).waitFor();
step('menu: arrow + Enter runs Duplicate (toast)');

// Toast dismiss
await page.getByRole('button', { name: 'Success toast' }).click();
await page.getByText('Review published').waitFor();
await page.getByRole('button', { name: 'Dismiss notification' }).first().click();
step('toast shows and dismisses');

// Dialog: opens modal, Escape closes, focus returns
const opener = page.getByRole('button', { name: 'Open dialog' });
await opener.click();
await page.getByRole('dialog', { name: 'For Login Assistance' }).waitFor();
await page.keyboard.press('Escape');
await page.getByRole('dialog').waitFor({ state: 'hidden' });
await expect(
  opener.evaluate((el) => el === document.activeElement),
  'dialog focus not returned',
);
step('dialog: opens, Escape closes, focus returns');

// Disclosure
const guidance = page.getByRole('button', { name: 'Guidance' });
await expect(
  (await guidance.getAttribute('aria-expanded')) === 'false',
  'guidance should start closed',
);
await guidance.click();
await page.getByText('Leave one comment per issue.').waitFor();
step('disclosure expands');

// Password toggle
const pw = page.getByLabel('Password', { exact: true });
await expect((await pw.getAttribute('type')) === 'password', 'password not masked');
await page.getByRole('button', { name: 'Show password' }).click();
await expect((await pw.getAttribute('type')) === 'text', 'password not revealed');
step('password show/hide');

// Date field
await page.getByLabel('Locking Date').fill('2027-01-15');
await expect((await page.getByLabel('Locking Date').inputValue()) === '2027-01-15', 'date not set');
step('date field accepts a date');

// Invalid field is described by its error
const invalid = page.getByRole('textbox', { name: /Review Name/ }).nth(1);
await expect((await invalid.getAttribute('aria-invalid')) === 'true', 'aria-invalid missing');
const desc = await invalid.getAttribute('aria-describedby');
await expect(
  (await page.locator(`#${desc.split(' ')[0].replace(/:/g, '\\:')}`).textContent()).includes(
    'Enter a review name',
  ),
  'error not linked',
);
step('invalid field linked to its error text');

await page.screenshot({ path: path.join(out, 'design-system.png'), fullPage: true });
console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
