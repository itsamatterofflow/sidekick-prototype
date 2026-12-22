// Click-through for Sign in (Figma 311:109961): guard redirect, required errors, wrong
// credentials, Forgot dialog, loading, return to the page you asked for, sign out.
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:5173';
const out = process.argv[3] || '.';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
const step = (msg) => console.log('✓ ' + msg);
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

await page.goto(base + '/');
await page.evaluate(() => {
  window.__app.reset();
});
await page.goto(base + '/reviews/rev-82');
await page.waitForURL('**/signin');
await page.getByRole('heading', { level: 1, name: 'Login' }).waitFor();
step('signed out: /reviews/rev-82 redirects to Login');
await page.screenshot({ path: out + '/signin-default.png' });

const user = page.getByRole('textbox', { name: 'Username' });
const pass = page.getByLabel('Password', { exact: true });
const submit = page.getByRole('button', { name: 'Login' });
await submit.click();
assert(await user.evaluate((el) => el === document.activeElement), 'username not focused');
assert((await page.getByText('Enter your username.').count()) === 1, 'username required');
assert((await page.getByText('Enter your password.').count()) === 1, 'password required');
step('empty submit: both required errors, focus on Username');

await page.getByRole('button', { name: 'Forgot username?' }).click();
const dlg = page.getByRole('dialog', { name: 'For Login Assistance' });
await dlg.waitFor();
assert((await dlg.getByText('Please contact your Vitech Support').count()) === 1, 'help copy');
await page.screenshot({ path: out + '/signin-help.png' });
await dlg.getByRole('button', { name: 'OK' }).click();
await dlg.waitFor({ state: 'hidden' });
await page.getByRole('button', { name: 'Forgot password?' }).click();
await dlg.waitFor();
await page.keyboard.press('Escape');
await dlg.waitFor({ state: 'hidden' });
assert(
  await page
    .getByRole('button', { name: 'Forgot password?' })
    .evaluate((el) => el === document.activeElement),
  'focus not returned',
);
step('Forgot username / password open "For Login Assistance"; OK and Escape close it');

await user.fill('Administrator');
await pass.fill('wrong');
await page.getByRole('button', { name: 'Show password' }).click();
assert((await pass.getAttribute('type')) === 'text', 'reveal');
await page.getByRole('button', { name: 'Hide password' }).click();
await submit.click();
await page.getByText('Logging you in…').waitFor();
await page.screenshot({ path: out + '/signin-loading.png' });
await page.getByText('Incorrect username or password, try again.').waitFor();
assert((await user.inputValue()) === 'Administrator', 'username kept');
assert(await pass.evaluate((el) => el === document.activeElement), 'password not focused');
assert(
  (await pass.getAttribute('aria-describedby'))?.length > 0 &&
    (await pass.getAttribute('aria-invalid')) === 'true',
  'error not linked',
);
await page.getByRole('button', { name: 'Try again' }).waitFor();
await page.screenshot({ path: out + '/signin-error.png' });
step('wrong credentials: "Logging you in…", values kept, linked error, button "Try again"');

await user.fill('admin');
await pass.fill('sidekick');
await page.keyboard.press('Enter');
await page.waitForURL('**/reviews/rev-82');
await page.getByRole('heading', { level: 1, name: /Lunar Lander/ }).waitFor();
step('admin / sidekick (Enter) returns to the page you asked for');

await page.goto(base + '/signin');
await page.waitForURL((u) => new URL(u).pathname === '/');
step('signed in: /signin goes Home');

const account = page.getByRole('button', { name: /^Account:/ });
await account.click();
await page.getByRole('menuitem', { name: 'Sign out' }).click();
await page.waitForURL('**/signin');
await page.goto(base + '/reviews');
await page.waitForURL('**/signin');
step('avatar menu → Sign out; pages redirect to Login again');

await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: out + '/signin-390.png' });
await page.evaluate(() => window.__app.seed('default'));
step('screenshots at 1440 and 390');

await browser.close();
if (errors.length) {
  console.log('console errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('no console errors');
