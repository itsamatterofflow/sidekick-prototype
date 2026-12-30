// Click-through for Task Execution commenting (Figma page 124:16232): list, new comment with
// type / priority / resolver / mention / related comment, formatting, reply, edit, delete,
// properties, decision + approval, teammates' updates, diagram states, locked and closed reviews.
// Usage: node scripts/qa/flow-comments.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (
  await browser.newContext({ viewport: { width: 1440, height: 1024 } })
).newPage();
page.setDefaultTimeout(20000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const shot = (n) => page.screenshot({ path: `${out}/comments-${n}.png` });
const button = (name, exact = false) => page.getByRole('button', { name, exact });
const item = (name) => page.getByRole('menuitem', { name });
const radio = (name) => page.getByRole('menuitemradio', { name });
const cards = page.locator('.c-card');
const heading = (name) => page.getByRole('heading', { level: 2, name, exact: true });
const send = button('Send comment', true);
const field = page.getByRole('textbox', { name: /comment|Reply/i });
const simulate = async (label) => {
  const panel = page.locator('.demo-panel');
  if ((await panel.getAttribute('open')) === null) await panel.locator('summary').click();
  await button(label, true).click();
  await page.getByText('Sent. Refresh the comments panel.').waitFor();
  await panel.locator('summary').click();
};
const task = `${base}/reviews/rev-82/tasks/t1`;

await page.goto(base + '/');
await page.evaluate(() => window.__app.seed('default'));
await page.goto(task);
await heading('Comments').waitFor();
assert((await cards.count()) === 5, 'five conversations');
assert(await page.getByText('Comment is Resolved').isVisible(), 'resolved footer');
await shot('01-list');
step('Comments list: five conversations, one resolved');

// Diagram: select an entity with two comments, then one without.
const tracker = button(/^Star Tracker, 2 comments/);
await tracker.click();
assert((await page.locator('.c-card--on').count()) === 2, 'two cards highlighted');
await shot('02-entity-selected');
await button(/^Sensor Bus, 0 comments/).click();
assert((await page.locator('.c-card--on').count()) === 0, 'highlight not cleared');
await button('Hide All Comments').click();
assert((await page.locator('.dg-node__count').count()) === 0, 'markers still shown');
await button('Show All Comments').click();
await page.setViewportSize({ width: 1440, height: 560 });
await tracker.click();
await button('Show More').click();
await page.setViewportSize({ width: 1440, height: 1024 });
await tracker.click();
step('entity selection highlights its comments; hide/show markers; Show More');

// New comment from the diagram.
await button('Comment on an entity').click();
await button(/^Clock Sync, 0 comments/).click();
await heading('Conversation').waitFor();
await page.getByText('There are no comments yet').waitFor();
assert(await send.isDisabled(), 'send should be disabled while empty');
await button('Comment type: Standard').click();
assert((await radio(/Decision/).count()) === 0, 'no decision on a new comment');
await radio('Question').click();
await button('Priority: No Priority').click();
await shot('03-priority');
await radio('Medium').click();
await button('Resolver: none').click();
await page.getByLabel('Search for a team member').fill('john s');
await page.getByRole('dialog', { name: 'Resolver' }).getByText('John Smith').click();
await page.getByText('No other team members match.').waitFor();
await shot('04-resolver');
await button('Close', true).click();
await button('Resolver: John Smith').waitFor();
await field.click();
await page.keyboard.type('@jo');
await page.getByRole('listbox', { name: 'Team members' }).waitFor();
await shot('05-mention');
await page.keyboard.press('Enter');
await page.keyboard.type('is the sync source shared? See #T-3');
await page.getByRole('listbox', { name: 'Comments' }).waitFor();
await shot('06-hash');
await page.keyboard.press('Enter');
await button('Bold').click();
await page.keyboard.type('before CDR');
await shot('07-filled');
await send.click();
await button('Sending').waitFor();
await cards.first().waitFor();
await page.waitForURL(/conversation=c11/);
const posted = cards.first();
assert((await posted.locator('.c-mention').textContent()) === '@John Smith', 'mention');
assert((await posted.locator('a.c-ref').textContent()) === '#LLA-1-T-3-C-2', 'related tag');
assert((await posted.locator('strong').textContent()) === 'before CDR', 'bold');
await button(/^Clock Sync, 1 comment/).waitFor();
await page.reload();
await posted.locator('strong').waitFor();
step('new comment: type, priority, resolver, @mention, #comment, bold; sending; saved');

// Reply, edit, relate, properties, delete.
await button('Add a comment', true).click();
await page.keyboard.type('One more detail');
await page.keyboard.press('ControlOrMeta+Enter');
await cards.nth(1).waitFor();
await cards.nth(1).getByRole('button', { name: 'Comment options' }).click();
await shot('08-options');
await item('Edit Comment Text').click();
const edit = page.getByRole('textbox', { name: 'Edit comment' });
await edit.waitFor();
await page.keyboard.type(' to check');
await shot('09-edit');
await button('Save changes').click();
await page.getByText('• Edited').waitFor();
assert((await cards.nth(1).textContent()).includes('One more detail to check'), 'edited text');
step('reply with ⌘/Ctrl+Enter; edit shows Edited');

await cards.first().getByRole('button', { name: 'Comment options' }).click();
await item('Relate Comment').click();
await page.getByLabel('Search for a comment').fill('watchdog');
await page
  .getByRole('dialog', { name: 'Relate a comment' })
  .getByText(/watchdog/)
  .click();
await page.getByText('No other comments match.').waitFor();
await shot('10-relate');
await page.keyboard.press('Escape');
await button('Related comments: 1').waitFor();
await cards.first().getByRole('button', { name: 'Comment options' }).click();
await item('View Properties').click();
const props = page.getByRole('dialog', { name: /Properties of #LLA-1-T-1-C-11/ });
await props.getByText('Clock Sync').waitFor();
await page.waitForTimeout(250);
await shot('11-properties');
await page.keyboard.press('Escape');
await props.waitFor({ state: 'hidden' });
step('relate from the menu; properties drawer');

await cards.nth(1).getByRole('button', { name: 'Comment options' }).click();
await item('Delete Comment').click();
const del = page.getByRole('dialog', { name: /delete Comment 12 from Conversation 11/ });
await del.waitFor();
await shot('12-delete');
await del.getByRole('button', { name: 'OK' }).click();
await cards.nth(1).waitFor({ state: 'detached' });
await page.goBack();
step('delete asks first, then removes the reply');

// Teammates' updates.
await page.goto(`${task}?conversation=c2`);
await cards.nth(2).waitFor();
await simulate('adds a comment');
await page.getByText('There are new comments').first().waitFor();
assert((await cards.count()) === 3, 'new comment should wait for refresh');
await shot('13-notice');
await button('Refresh').first().click();
await cards.nth(3).waitFor();
assert((await page.locator('.c-card--new').count()) === 1, 'new comment highlighted');
await shot('14-new');
await simulate('deletes theirs');
await page.getByText('There are deleted comments').first().waitFor();
await button('Refresh').first().click();
await cards.nth(3).waitFor({ state: 'detached' });
await simulate('edits theirs');
await page.getByText('Someone has made updates').first().waitFor();
await button('Refresh').first().click();
await page.getByText('• Edited').waitFor();
await cards.nth(2).getByRole('button', { name: 'Comment options' }).click();
await item('Edit Comment Text').click();
await page.getByRole('textbox', { name: 'Edit comment' }).waitFor();
await page.keyboard.type(' mine');
await simulate('changes mine');
await button('Save changes').click();
await page.getByText('Your edit wasn’t saved').waitFor();
assert(!(await cards.nth(2).textContent()).includes(' mine'), 'first change should win');
step('teammate adds, deletes, edits; same-comment conflict keeps the first change');

// Decision and approval (Maria is the resolver of c8).
await page.goto(`${task}?conversation=c2`);
await button('Add a comment', true).click();
await button('Comment type: Standard').last().click();
assert(await radio(/Decision/).isDisabled(), 'only the resolver can decide');
await page.keyboard.press('Escape');
await page.goto(`${task}?conversation=c8`);
await button('Add a comment', true).click();
await button('Comment type: Standard').last().click();
await radio('Decision').click();
await field.click();
await page.keyboard.type('Remove the second self-test.');
await shot('15-decision');
await send.click();
await page.getByText('Conversation is Closed').waitFor();
await page.getByText('Not accepting comments.').waitFor();
await page.getByText('Comment is Resolved').waitFor();
await button('Resolution approval: Pending').click();
await shot('16-approval');
await page.getByRole('menuitemradio', { name: 'Approved', exact: true }).click();
await button('Resolution approval: Approved').click();
await radio('Disapproved').click();
await button('Resolution approval: Disapproved').waitFor();
await shot('17-closed');
step('decision by the resolver closes the conversation; approval pending → approved → disapproved');

// Home comment task → conversation → resolved → task complete.
await page.goto(base + '/');
await page.getByRole('link', { name: 'Go to Conversation: Resolve LLA-1-T-3-C-2' }).click();
await page.waitForURL('**/reviews/rev-82/tasks/t3?conversation=c2');
await button('Add a comment', true).click();
await button('Comment type: Standard').last().click();
await radio('Decision').click();
await field.click();
await page.keyboard.type('Use 50 Hz.');
await send.click();
await page.getByText('Conversation is Closed').waitFor();
await page.goto(base + '/');
await page
  .locator('.work-item', { hasText: 'Resolve LLA-1-T-3-C-2' })
  .getByText('Complete')
  .waitFor();
step('Home: Go to Conversation; a decision completes the comment task');

// Locked and closed reviews; reviews published from a draft.
await page.goto(`${base}/reviews/rev-81/tasks/t1`);
await page.getByText(/This review is locked/).waitFor();
assert((await button('Add a Comment', true).count()) === 0, 'locked: no new comments');
await page.evaluate(() => window.__app.storage.reviews.update('rev-81', { reviewState: 'Closed' }));
await page.getByText(/This review is closed/).waitFor();
await page.evaluate(() => window.__app.storage.reviews.publish('rev-83'));
await page.goto(`${base}/reviews/rev-83/tasks/t-tk-heater-erik`);
await page.getByText('There are no comments yet').waitFor();
step('locked and closed reviews; published draft starts with no comments');

// Panning, zoom, full screen, narrow windows.
await page.goto(task);
await button('Zoom in').click();
await button('Zoom to fit').click();
await button('Full screen').click();
await heading('Comments').waitFor({ state: 'detached' });
await button('Show comments panel').click();
await heading('Comments').waitFor();
for (const [w, h] of [
  [1024, 768],
  [768, 1024],
  [390, 844],
]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(200);
  await shot(`w${w}`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(over <= 0, `page scrolls sideways at ${w}`);
}
step('zoom, fit, full screen; no sideways scroll at 1024, 768, 390');

await browser.close();
if (errors.length) {
  console.log('console errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('no console errors');
