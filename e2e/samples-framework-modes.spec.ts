import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { expect, test, type Page } from '@playwright/test';

const NEXT = 'http://127.0.0.1:5185';

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

test('Next.js app router renders from a server component and hydrates', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  const html = await (await request.get(`${NEXT}/app-router`)).text();
  expect(html).toMatch(/<war-button\b[^>]*>From the server<\/war-button>/);

  const errors = collectErrors(page);
  await page.goto(`${NEXT}/app-router`);
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByLabel('Count')).toHaveText('1');
  expect(errors).toEqual([]);
});

test('Next.js streams the shell before the slow part', async () => {
  const response = await fetch(`${NEXT}/streaming`);
  const reader = response
    .body!.pipeThrough(new TextDecoderStream())
    .getReader();
  let html = '';
  const readUntil = async (part: string) => {
    while (!html.includes(part)) {
      const { value, done } = await reader.read();
      if (done) break;
      html += value;
    }
    expect(html).toContain(part);
  };
  await readUntil('Loading report</war-button>');
  // Order, not a clock: the shell is here while the slow part is not yet sent.
  expect(html).not.toContain('Streamed report</war-button>');
  await readUntil('Streamed report</war-button>');
});

const ANGULAR = '/apps/samples/angular';

const isZoneless = (page: Page) => page.evaluate(() => !('Zone' in globalThis));

test('Angular NgModule app renders and updates without zone.js', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto(`${ANGULAR}/module.html`);
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByLabel('Count')).toHaveText('1');
  expect(await isZoneless(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('Angular hydrates the server markup', async ({ page }) => {
  const { stdout } = await promisify(execFile)(process.execPath, [
    'apps/samples/angular/ssr-hydrate.js',
  ]);
  await page.route('**/angular/hydrate.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: stdout }),
  );
  const errors = collectErrors(page);
  await page.goto(`${ANGULAR}/hydrate.html`);
  await expect(page.locator('body')).toHaveAttribute('data-reused', 'true');
  await expect(page.locator('war-button')).toHaveCount(1);
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByLabel('Count')).toHaveText('1');
  expect(await isZoneless(page)).toBe(true);
  // The dev server's reload socket is refused on a fulfilled page.
  const own = errors.filter((text) => !/vite|WebSocket/i.test(text));
  expect(own).toEqual([]);
});

test('Blazor Interactive Auto runs on the server, then in WebAssembly', async ({
  page,
}) => {
  // The first visit also downloads the WebAssembly runtime.
  test.setTimeout(90_000);
  const errors = collectErrors(page);
  const renderer = page.getByLabel('Renderer');
  const model = page.getByLabel('Blazor model');
  const action = page.locator('war-empty-state').getByRole('button').first();
  let downloaded = false;
  page.on('response', (response) => {
    // The console does not name the file that failed, so record it here.
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`);
    if (/dotnet\.native.*\.wasm$/.test(response.url())) downloaded = true;
  });

  await page.goto('http://127.0.0.1:5184/');
  await expect(renderer).toHaveText('Server');
  await action.click();
  await expect(model).not.toHaveText('Ready to create');

  await expect.poll(() => downloaded, { timeout: 60_000 }).toBe(true);
  await page.waitForLoadState('networkidle');
  await page.reload();
  await expect(renderer).toHaveText('WebAssembly', { timeout: 30_000 });
  await action.click();
  await expect(model).not.toHaveText('Ready to create');
  expect(errors).toEqual([]);
});
