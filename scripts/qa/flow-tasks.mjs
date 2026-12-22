// Click-through for the Task List builder (Figma 5623:396780, "task list setup").
// Usage: node scripts/qa/flow-tasks.mjs <baseUrl> <outDir>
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
await page.evaluate(() => {
  window.__app.seed('default');
  // A Digital Review Package with Thermal Control System content to pick review objects from.
  window.__app.storage.reviews.update('rev-83', {
    package: {
      phase: 'content',
      projectIds: ['p-tcs'],
      content: {
        'p-tcs': {
          entityIds: ['p-tcs:cmp:1', 'p-tcs:cmp:4', 'p-tcs:tbl:1'],
          savedAt: new Date().toISOString(),
        },
      },
      complete: true,
    },
  });
});

await page.goto(base + '/reviews/rev-83/builder');
await page.getByRole('link', { name: /Tasks\s*Start/ }).click();
await page.waitForURL('**/reviews/rev-83/builder/tasks');
await page.getByRole('heading', { level: 1, name: 'Tasks Builder' }).waitFor();
assert(
  (await page.getByRole('tab', { name: 'Individuals' }).getAttribute('aria-selected')) === 'true',
  'Individuals tab',
);
const list1 = page.locator('.tl__list').nth(0);
await page.getByRole('region', { name: 'Task list 1' }).waitFor();
await list1.getByRole('textbox', { name: 'Task list name' }).waitFor();
assert((await list1.getByRole('listitem').count()) === 1, 'one blank task');
step('step list → Tasks Builder: Individuals tab, one list with one blank task');

// Finish with nothing filled: errors, focus on the first.
await page.getByRole('button', { name: 'Finish' }).click();
await page.getByText('Some task details are missing').waitFor();
await page.getByText('Name this task list. Choose at least one assignee.').waitFor();
await page.getByText('Task 1: choose a task type.').waitFor();
const name1 = list1.getByRole('textbox', { name: 'Task list name' });
assert(await focused(name1), 'list name not focused');
assert((await name1.getAttribute('aria-invalid')) === 'true', 'name not invalid');
step('Finish validates: inline errors linked to fields, focus on the first');

await name1.fill('Thermal design review');
const assignee = list1.getByRole('button', { name: /^Assignees/ });
await assignee.click();
const search = page.getByRole('searchbox', { name: 'Search for a team member' });
assert(await focused(search), 'search not focused');
await search.fill('er');
const options = page.getByRole('listbox', { name: /Assignees/ }).getByRole('option');
assert((await options.count()) === 1, 'one match for "er" (Erik Nason)');
await page.screenshot({ path: `${out}/tasks-assignee.png` });
await page.keyboard.press('Enter');
await search.fill('');
await page.getByRole('option', { name: 'Maria Vargas' }).click();
await page.keyboard.press('Escape');
assert((await assignee.textContent()).includes('Maria Vargas+1'), 'trigger shows first +1');
await list1.getByLabel('Due date').fill('2027-01-15');
await page.getByText('Name this task list.').waitFor({ state: 'hidden' });
step('assignee menu: search, Enter picks, multi-select; trigger "Maria Vargas +1"; due date');

// Task 1: Model Review with a review object from the package.
await list1.getByRole('button', { name: /^Task 1 type/ }).click();
await page.getByRole('option', { name: 'Model Review' }).click();
await list1.getByRole('textbox', { name: 'Task 1 name' }).fill('Review heater controller sizing');
await list1.getByRole('textbox', { name: 'Task 1 description' }).fill('Check duty cycle margins.');
await list1.getByRole('button', { name: /Task 1 review object: none chosen/ }).click();
const picker = page.getByRole('dialog', { name: 'Data Review Package' });
await picker.waitFor();
const browserList = picker.getByRole('listbox', { name: 'Project Browser' });
assert((await browserList.getByRole('option').count()) === 2, 'two components in package');
const viewsList = picker.getByRole('listbox', { name: 'Views' });
assert((await viewsList.getByRole('option').count()) === 1, 'one view in package');
await picker.getByRole('searchbox', { name: 'Search entities' }).fill('heater');
assert((await browserList.getByRole('option').count()) === 1, 'search filters');
await browserList.getByRole('option', { name: /Heater controller/ }).click();
await page.screenshot({ path: `${out}/tasks-picker.png` });
await picker.getByRole('button', { name: 'Add Review Object' }).click();
await picker.waitFor({ state: 'hidden' });
await list1
  .getByRole('button', { name: /Task 1 review object: TCS-CMP-4 Heater controller/ })
  .waitFor();
step('Model Review task: name, description, review object picked from the package (search)');

// More tasks: add, reorder, remove.
await list1.getByRole('button', { name: 'Add New Task' }).click();
const type2 = list1.getByRole('button', { name: /^Task 2 type/ });
await page.waitForFunction(() =>
  document.activeElement?.getAttribute('aria-label')?.startsWith('Task 2 type'),
);
await type2.click();
await page.getByRole('option', { name: 'Analysis' }).click();
assert(
  (await list1.getByRole('button', { name: /Task 2 review object/ }).count()) === 0,
  'Analysis has no review object',
);
await list1.getByRole('textbox', { name: 'Task 2 name' }).fill('Check radiator sizing');
await list1.getByRole('button', { name: 'Task 2 actions' }).click();
await page.getByRole('menuitem', { name: 'Move up' }).click();
assert(
  (await list1.getByRole('textbox', { name: 'Task 1 name' }).inputValue()) ===
    'Check radiator sizing',
  'move up',
);
await list1.getByRole('button', { name: 'Add New Task' }).click();
await list1.getByRole('button', { name: 'Task 3 actions' }).click();
await page.getByRole('menuitem', { name: 'Remove task' }).click();
await page.waitForFunction(
  () =>
    document.querySelectorAll('[aria-label="Tasks in Thermal design review"] > li').length === 2,
);
step('Add New Task focuses its type; Move up reorders; Remove task');

// Task lists: add, delete, collapse, save to library.
await page.getByRole('button', { name: 'Add Task List' }).click();
const list2 = page.getByRole('region', { name: 'Task list 2' });
await page.waitForFunction(
  () =>
    document.activeElement?.getAttribute('aria-label') === 'Task list name' &&
    document.activeElement.closest('.tl__list') === document.querySelectorAll('.tl__list')[1],
);
await list2.getByRole('button', { name: 'Task list 2 options' }).click();
await page.getByRole('menuitem', { name: 'Delete task list' }).click();
await list2.waitFor({ state: 'detached' });
const listA = page.getByRole('region', { name: 'Thermal design review' });
const toggle = listA.getByRole('button', { name: 'Collapse Thermal design review' });
await toggle.click();
assert((await listA.getByRole('listitem').count()) === 0, 'collapsed hides tasks');
await listA.getByRole('button', { name: 'Expand Thermal design review' }).click();
await listA.getByRole('button', { name: 'Save As Task Library' }).click();
await page.getByText('“Thermal design review” saved to your task library').waitFor();
step('Add Task List focuses its name; delete list; collapse / expand; Save As Task Library');

await page.getByText('Draft saved').waitFor();
await page.reload();
await listA.getByRole('textbox', { name: 'Task 2 name' }).waitFor();
assert(
  (await listA.getByRole('textbox', { name: 'Task 2 name' }).inputValue()) ===
    'Review heater controller sizing',
  'autosave lost',
);
await page.screenshot({ path: `${out}/tasks-builder.png` });
step('autosave survives reload');

await page.getByRole('button', { name: 'Finish' }).click();
await page.waitForURL('**/reviews/rev-83/builder');
await page.getByText('Task lists saved').waitFor();
await page.getByRole('link', { name: /Tasks\s*Edit/ }).waitFor();
step('Finish saves and the Tasks step shows Edit');

// Publishing turns the lists into tasks (2 tasks × 2 assignees).
await page.evaluate(() => window.__app.storage.reviews.publish('rev-83'));
await page.goto(base + '/reviews/rev-83/tasks');
await page.getByText('Check radiator sizing').first().waitFor();
assert((await page.getByText('Review heater controller sizing').count()) === 2, 'one per assignee');
step('publish: built tasks appear on the task list, one per assignee');

// Empty package: the picker points to the DRP builder.
await page.goto(base + '/reviews/new');
await page.waitForURL(/\/reviews\/rev-\d+\/builder$/);
await page.goto(page.url() + '/tasks');
await page.getByRole('button', { name: /^Task 1 type/ }).click();
await page.getByRole('option', { name: 'Model Edit' }).click();
await page.getByRole('button', { name: /Task 1 review object/ }).click();
const empty = page.getByRole('dialog', { name: 'Data Review Package' });
await empty.getByText('has no model content yet').waitFor();
await empty.getByRole('link', { name: 'Open Digital Review Package Builder' }).click();
await page.waitForURL(/\/builder\/package$/);
step('picker with an empty package links to the DRP builder');

await page.goto(base + '/reviews/rev-83/builder');
await page.evaluate(() => window.__app.seed('default'));
await page.setViewportSize({ width: 768, height: 1000 });
await page.goto(base + '/reviews/rev-83/builder/tasks');
await page.getByRole('heading', { level: 1, name: 'Tasks Builder' }).waitFor();
await page.screenshot({ path: `${out}/tasks-768.png` });
step('screenshots at 1440 and 768');

await browser.close();
if (errors.length) {
  console.log('console errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('no console errors');
