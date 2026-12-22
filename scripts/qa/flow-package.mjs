// Click-through for the Digital Review Package builder (Figma 5623:388655, class folders).
// Usage: node scripts/qa/flow-package.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';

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
const focused = (loc) => loc.evaluate((el) => el === document.activeElement);

await page.goto(base + '/');
await page.evaluate(() => window.__app.seed('default'));

// Entry from the builder step list.
await page.goto(base + '/reviews/rev-83/builder');
await page.getByRole('link', { name: /Digital Review Package\s*Start/ }).click();
await page.waitForURL('**/reviews/rev-83/builder/package');
await page.getByRole('heading', { level: 1, name: 'Digital Review Package Builder' }).waitFor();
const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
assert((await crumbs.getByRole('link', { name: 'Review Details' }).count()) === 1, 'breadcrumb');
await page.getByText('No Projects are Selected').waitFor();
const next = page.getByRole('button', { name: 'Next' });
assert(await next.isDisabled(), 'Next should start disabled');
assert(await page.getByRole('button', { name: 'Previous' }).isDisabled(), 'Previous disabled');
step('step list → DRP builder: breadcrumb, empty projects card, Next disabled');

// Repository Explorer: search, mouse and keyboard selection.
const addProject = page.getByRole('button', { name: 'Add Project' });
await addProject.click();
const repo = page.getByRole('dialog', { name: 'Repository Explorer' });
await repo.waitFor();
const search = repo.getByRole('searchbox', { name: 'Search for a project' });
assert(await focused(search), 'search not focused');
await page.screenshot({ path: `${out}/drp-explorer.png` });
await page.keyboard.press('Escape');
await repo.waitFor({ state: 'hidden' });
assert(await focused(addProject), 'focus not returned to Add Project');
await addProject.click();
await search.fill('thermal');
const tree = repo.getByRole('tree', { name: 'GENESYS projects' });
assert((await tree.getByRole('treeitem').count()) === 3, 'search should show 1 folder + 2');
await tree.getByRole('treeitem', { name: 'Thermal Control System' }).click();
await search.fill('zzz');
await repo.getByText('No projects match “zzz”').waitFor();
await search.fill('');
await tree.getByRole('treeitem', { name: 'Lunar Programs' }).focus();
await page.keyboard.press('ArrowRight');
await page.keyboard.press('ArrowDown');
assert(
  await focused(tree.getByRole('treeitem', { name: 'Lunar Lander Avionics' })),
  'ArrowDown should reach the first project',
);
await page.keyboard.press('Space');
await page.keyboard.press('ArrowLeft');
assert(await focused(tree.getByRole('treeitem', { name: 'Lunar Programs' })), 'ArrowLeft parent');
await tree.getByRole('treeitem', { name: 'Partner Programs' }).click();
await tree.getByRole('treeitem', { name: /Partner Payload Interface/ }).click();
assert(
  (await tree.getByRole('treeitem', { selected: true }).count()) === 2,
  'two visible selected (Thermal folder collapsed again)',
);
await repo.getByText('3 selected').waitFor();
await repo.getByRole('button', { name: 'Add projects' }).click();
await page.getByText('Loading projects…').waitFor();
const chips = page.getByRole('list', { name: 'Selected projects' }).getByRole('listitem');
await chips.first().waitFor();
assert((await chips.count()) === 3, 'three chips');
await page.getByText('Last saved a second ago').waitFor();
step('Repository Explorer: search, Escape, keyboard tree; 3 projects added after loading');

await page.getByRole('button', { name: 'Remove Lunar Lander Avionics' }).click();
await page.waitForFunction(
  () => document.querySelectorAll('[aria-label="Selected projects"] li').length === 2,
);
assert(await next.isEnabled(), 'Next enabled');
await page.screenshot({ path: `${out}/drp-projects.png` });
await next.click();
step('remove a project chip; Next goes to content selection');

// Phase 2: one card per project; restricted project can't be opened.
const cards = page.getByRole('list', { name: 'Projects in this package' }).getByRole('listitem');
await cards.first().waitFor();
assert((await cards.count()) === 2, 'two project cards');
const restricted = cards.filter({ hasText: 'Unknown' });
await restricted.getByText('You don’t have permission').waitFor();
assert(
  await restricted.getByRole('button', { name: 'Content Not Available' }).isDisabled(),
  'restricted button disabled',
);
const finish = page.getByRole('button', { name: 'Finish' });
assert(await finish.isDisabled(), 'Finish disabled without content');
step('content phase: project cards, restricted project shows "Unknown" + no access');

// Model Content Selection.
const tcs = cards.filter({ hasText: 'Thermal Control System' });
await tcs.getByRole('button', { name: 'Select Model Content' }).click();
const sel = page.getByRole('dialog', { name: /Select Model Content: Thermal Control System/ });
await sel.waitFor();
assert(
  (await sel.getByRole('tab', { name: 'Classic' }).getAttribute('aria-selected')) === 'true',
  'Classic tab',
);
const srcList = sel.getByRole('listbox', { name: 'Project Browser' });
assert((await srcList.getByRole('option').count()) === 7, 'Requirements has 7 entities');
for (const i of [0, 1, 2]) await srcList.getByRole('option').nth(i).click();
await sel.getByRole('button', { name: 'Add Entities' }).click();
const tgtList = sel.getByRole('listbox', { name: 'Browser', exact: true });
assert((await tgtList.getByRole('option').count()) === 3, 'target has 3');
assert((await srcList.getByRole('option').count()) === 4, 'source has 4 left');
await page.screenshot({ path: `${out}/drp-selection.png` });
await tgtList.getByRole('option').first().click();
await sel.getByRole('button', { name: 'Remove Entities' }).click();
assert((await tgtList.getByRole('option').count()) === 2, 'target has 2 after remove');
await sel
  .getByRole('tree', { name: 'Source project explorer' })
  .getByRole('treeitem', { name: /Table Definitions/ })
  .click();
await sel.getByRole('checkbox', { name: 'Select All' }).first().check();
await sel.getByRole('button', { name: 'Add Entities' }).click();
await sel.getByText('5 in target').waitFor();
await sel.getByRole('tab', { name: 'Classic' }).focus();
await page.keyboard.press('ArrowRight');
await sel.getByText('Containment selection is coming later').waitFor();
await page.keyboard.press('ArrowLeft');
await sel.getByRole('button', { name: 'Save content' }).click();
await tcs.getByText('Loading content…').first().waitFor();
await tcs.getByText(/Saved a second ago · 5 items/).waitFor();
step('Classic selection: add, remove, Select All on views, tabs by keyboard; saved 5 items');

await tcs.getByRole('button', { name: 'Preview Content' }).click();
const prev = page.getByRole('dialog', { name: 'Thermal Control System' });
await prev.waitFor();
assert((await prev.getByRole('listitem').count()) === 5, 'preview lists 5');
await prev.getByRole('button', { name: 'Done' }).click();
await prev.waitFor({ state: 'hidden' });
await page.screenshot({ path: `${out}/drp-content.png` });
step('Preview Content lists the 5 items by folder');

await finish.click();
await page.waitForURL('**/reviews/rev-83/builder');
await page.getByText('Digital Review Package saved').waitFor();
await page.getByRole('link', { name: /Digital Review Package\s*Edit/ }).click();
await cards.first().waitFor();
await tcs.getByText(/5 items/).waitFor();
step('Finish saves, step shows Edit, reopening keeps the content phase');

await page.setViewportSize({ width: 768, height: 1000 });
await page.screenshot({ path: `${out}/drp-content-768.png` });
await page.evaluate(() => window.__app.seed('default'));
step('screenshots at 1440 and 768');

await browser.close();
if (errors.length) {
  console.log('console errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('no console errors');
