import { chromium } from '../../../../tools/whitebox-demo/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const directory = fileURLToPath(new URL('.', import.meta.url));
const application = fileURLToPath(new URL('../../', import.meta.url));
const assets = join(directory, 'assets');
await mkdir(assets, { recursive: true });
// Use the repository's public test fixture; never log credentials or cookies.
const fixture = await readFile(new URL('../baseline/helpers.ts', import.meta.url), 'utf8');
const email = fixture.match(/email: '([^']+)'/)[1];
const password = fixture.match(/password: '([^']+)'/)[1];
const server = spawn(process.execPath, ['backend/dist/server.js'], {
  cwd: application, env: { ...process.env, DATABASE_URL: ':memory:', PORT: '0', HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
});
let browser;
const results = [];
try {
  const baseURL = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server startup timed out')), 15000);
    server.stdout.on('data', chunk => {
      const match = String(chunk).match(/http:\/\/localhost:(\d+)/);
      if (match) { clearTimeout(timer); resolve(`http://127.0.0.1:${match[1]}`); }
    });
    server.on('error', reject);
    server.on('exit', code => { clearTimeout(timer); reject(new Error(`Server exited: ${code}`)); });
  });
  browser = await chromium.launch(process.env.TEAM16_BROWSER
    ? { executablePath: process.env.TEAM16_BROWSER }
    : { channel: 'msedge' });
  const run = async (id, name, execute) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 1600, height: 1000 } });
    const page = await context.newPage();
    const evidence = {};
    let failure;
    try { await execute(page, evidence); } catch (error) { failure = error.message; }
    await page.screenshot({ path: join(assets, `${id}.png`), fullPage: true });
    results.push({ id, name, status: failure ? 'FAIL' : 'PASS', evidence, failure });
    console.log(`${id}: ${failure ? 'FAIL' : 'PASS'} — ${name}`);
    await context.close();
  };
  const button = (page, name) => page.getByRole('button', { name, exact: true });
  const createBook = async (page, name) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Books', exact: true }).click();
    await button(page, 'Create New Book').click();
    await page.getByLabel('Name', { exact: true }).fill(name);
    await page.getByLabel('Description', { exact: true }).fill('Team 16 reference description');
    await button(page, 'Save Book').click();
    await page.getByRole('heading', { name, exact: true }).waitFor();
  };
  const login = async page => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Login', exact: true }).click();
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await button(page, 'Login').click();
    await page.getByRole('region', { name: 'My Recent Drafts', exact: true }).waitFor();
  };
  const formControls = async page => page.locator('main').locator('input, textarea, select, button, [contenteditable="true"]').evaluateAll(
    elements => elements.map(el => ({ tag: el.tagName, type: el.getAttribute('type'),
      label: el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent?.trim() || '' })));

  await run('T16-01', 'Favoriting a visited book removes its recent-view entry', async (page, evidence) => {
    await login(page);
    await createBook(page, 'T16 Recent Favorite');
    await page.getByRole('link', { name: 'BookStack Demo', exact: true }).click();
    const recent = page.getByRole('region', { name: 'My Recently Viewed', exact: true });
    await recent.waitFor();
    evidence.before = await recent.getByRole('button', { name: 'T16 Recent Favorite', exact: true }).count();
    assert.equal(evidence.before, 1, 'Setup: visited book must be recorded before favoriting');
    await page.screenshot({ path: join(assets, 'T16-01-before.png'), fullPage: true });
    await button(page, 'T16 Recent Favorite').click();
    await button(page, 'Favorite').click();
    await button(page, 'Unfavorite').waitFor();
    await page.getByRole('link', { name: 'BookStack Demo', exact: true }).click();
    await recent.waitFor();
    await page.reload();
    await recent.waitFor();
    evidence.after = await recent.getByRole('button', { name: 'T16 Recent Favorite', exact: true }).count();
    evidence.favorites = await page.getByRole('region', { name: 'My Most Viewed Favorites', exact: true }).innerText();
    assert.equal(evidence.after, 1, 'REQ-7.1: visited identity must remain in My Recently Viewed after favoriting');
  });
  await run('T16-02', 'Shelf editor has no related-book editing facility', async (page, evidence) => {
    await createBook(page, 'T16 Existing Book');
    await page.getByRole('link', { name: 'Shelves', exact: true }).click();
    await button(page, 'Benchmark Bootstrap Shelf').click();
    await button(page, 'New Shelf').click();
    await page.getByLabel('Name', { exact: true }).fill('T16 Editable Shelf');
    await button(page, 'Save Shelf').click();
    await button(page, 'T16 Editable Shelf').click();
    await button(page, 'Edit').click();
    await page.getByLabel('Name', { exact: true }).waitFor();
    evidence.controls = await formControls(page);
    evidence.main = await page.locator('main').innerText();
    assert.ok(/book/i.test(JSON.stringify(evidence.controls)), 'REQ-4.5: shelf editor must support editing related books');
  });
  for (const [id, name, pattern, message] of [
    ['T16-03', 'Book description has no rich-text editing facility', /bold|italic|format|rich|contenteditable|strong|emphasis/i, 'REQ-5.3/5.4: description must support rich text'],
    ['T16-04', 'Book forms have no optional cover facility', /cover|image|file|封面/i, 'REQ-5.3/5.4: optional cover must be supported'],
    ['T16-05', 'Book forms have no default page template facility', /template|模板/i, 'REQ-5.3/5.4: default page template must be selectable'],
  ]) {
    await run(id, name, async (page, evidence) => {
      await page.goto('/books');
      await button(page, 'Create New Book').click();
      evidence.createControls = await formControls(page);
      evidence.createMain = await page.locator('main').innerText();
      await page.screenshot({ path: join(assets, `${id}-create.png`), fullPage: true });
      await page.getByLabel('Name', { exact: true }).fill(`${id} Book`);
      await button(page, 'Save Book').click();
      await page.getByRole('heading', { name: `${id} Book`, exact: true }).waitFor();
      await button(page, 'Edit').click();
      await page.getByLabel('Name', { exact: true }).waitFor();
      evidence.editControls = await formControls(page);
      evidence.contentEditableCount = await page.locator('main [contenteditable="true"], main iframe').count();
      const supported = pattern.test(JSON.stringify([...evidence.createControls, ...evidence.editControls]))
        || (id === 'T16-03' && evidence.contentEditableCount > 0);
      assert.ok(supported, message);
    });
  }
  await run('T16-06', 'Authenticated dashboard omits Recent Activity', async (page, evidence) => {
    await login(page);
    await createBook(page, 'T16 Activity Book');
    await button(page, 'New Page').click();
    await page.getByLabel('Page title', { exact: true }).fill('T16 Activity Page');
    await page.getByLabel('Write your page content here...', { exact: true }).fill('Team 16 published content');
    await button(page, 'Save Page').click();
    await page.getByRole('heading', { name: 'T16 Activity Book', exact: true }).waitFor();
    await page.getByRole('link', { name: 'BookStack Demo', exact: true }).click();
    await page.getByRole('region', { name: 'Recently Updated Pages', exact: true }).waitFor();
    evidence.main = await page.locator('main').innerText();
    evidence.regions = await page.getByRole('region').evaluateAll(elements => elements.map(el => el.getAttribute('aria-label')));
    assert.ok(/Recent Activity/i.test(evidence.main), 'REQ-3/3.1 and reference image: Recent Activity must appear');
  });
  await run('T16-07', 'Authenticated dashboard omits its display controls', async (page, evidence) => {
    await login(page);
    evidence.main = await page.locator('main').innerText();
    evidence.actions = await page.locator('main button, main a, main input, main [role="switch"]').evaluateAll(
      elements => elements.map(el => ({ tag: el.tagName, label: el.getAttribute('aria-label') || el.textContent?.trim() || '' })));
    const text = JSON.stringify(evidence.actions);
    evidence.toggleDetails = /Toggle Details/i.test(text);
    evidence.darkMode = /Dark Mode/i.test(text);
    assert.ok(evidence.toggleDetails && evidence.darkMode,
      'REQ-3.1 and reference image: dashboard display controls Toggle Details and Dark Mode must be available');
  });
  await run('T16-08', 'History navigation between drafts keeps the previous draft editor values', async (page, evidence) => {
    await login(page);
    await createBook(page, 'T16 Draft Navigation Book');
    const titleField = page.getByLabel('Page title', { exact: true });
    const bodyField = page.getByLabel('Write your page content here...', { exact: true });
    for (const suffix of ['A', 'B']) {
      await button(page, 'New Page').click();
      await titleField.fill(`T16 Draft ${suffix}`);
      await bodyField.fill(`Original content of draft ${suffix}`);
      await button(page, 'Save Draft').click();
      await page.getByRole('heading', { name: 'T16 Draft Navigation Book', exact: true }).waitFor();
    }
    await page.getByRole('region', { name: 'Page list', exact: true }).getByRole('button', { name: 'T16 Draft A', exact: true }).click();
    await titleField.waitFor();
    assert.equal(await titleField.inputValue(), 'T16 Draft A', 'Setup: draft A opens with its own title');
    const draftAURL = page.url();
    await button(page, 'Back to book').click();
    await page.getByRole('region', { name: 'Page list', exact: true }).getByRole('button', { name: 'T16 Draft B', exact: true }).click();
    await titleField.waitFor();
    assert.equal(await titleField.inputValue(), 'T16 Draft B', 'Setup: draft B opens with its own title');
    await page.screenshot({ path: join(assets, 'T16-08-before.png'), fullPage: true });
    const draftAPath = new URL(draftAURL).pathname.replace('/pages/', '/api/pages/');
    const responsePromise = page.waitForResponse(response => new URL(response.url()).pathname === draftAPath);
    // Equivalent to selecting draft A in the browser Back button's history menu.
    await page.evaluate(() => history.go(-2));
    await page.waitForURL(draftAURL);
    const response = await responsePromise;
    const savedA = await response.json();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    evidence.targetPath = new URL(page.url()).pathname;
    evidence.savedDraft = { title: savedA.title, body: savedA.body };
    evidence.editor = { title: await titleField.inputValue(), body: await bodyField.inputValue() };
    await page.reload();
    await titleField.waitFor();
    evidence.afterReload = { title: await titleField.inputValue(), body: await bodyField.inputValue() };
    await page.screenshot({ path: join(assets, 'T16-08-reloaded.png'), fullPage: true });
    // Return to the failing state for the standard evidence screenshot.
    await button(page, 'Back to book').click();
    await page.getByRole('region', { name: 'Page list', exact: true }).getByRole('button', { name: 'T16 Draft B', exact: true }).click();
    await titleField.waitFor();
    const again = page.waitForResponse(response => new URL(response.url()).pathname === draftAPath);
    await page.evaluate(() => history.go(-2));
    await page.waitForURL(draftAURL);
    await again;
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(evidence.editor.title, savedA.title,
      'REQ-6.1: reopening draft A through browser history must display draft A, not draft B');
  });
  await writeFile(join(assets, 'results.json'), JSON.stringify({
    generatedAt: new Date().toISOString(), node: process.version,
    browser: browser.version(), database: 'isolated in-memory, no private state injection', results,
  }, null, 2) + '\n');
  process.exitCode = results.some(result => result.status === 'FAIL') ? 1 : 0;
} finally {
  if (browser) await browser.close();
  server.kill();
}
