/** DOCS-A03-F05: the demo module of a page opened on Example is fetched late, rendered when asked. */
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
const url = '/components/grid/GRID-A01-F01/';
/** The script of this example: its source file in development, the chunk of its grid area in a build. */
const MODULE = /\/(GRID-A01-F01\.ts|examples-grid-A01\.[^/]*\.js)(\?|$)/;

async function countRequests(page: Page) {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (MODULE.test(request.url())) requests.push(request.url());
  });
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const demo = document.querySelector('[data-demo]')!;
      new MutationObserver((records) => {
        const added = records.filter((record) => record.addedNodes.length);
        const before = Number(document.body.dataset.renders ?? 0);
        document.body.dataset.renders = String(before + added.length);
      }).observe(demo, { childList: true });
    });
  });
  return requests;
}

async function openDemo(page: Page) {
  await page.getByRole('tab', { name: 'Demo', exact: true }).click();
  await expect(page.locator('[data-demo] > *').first()).toBeVisible();
  await page.getByRole('tab', { name: 'Example', exact: true }).click();
  await page.getByRole('tab', { name: 'Demo', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-renders', '1');
}

test('nothing is requested before idle, and idle only fetches', async ({
  page,
}) => {
  const requests = await countRequests(page);
  await page.addInitScript(() => {
    const held: IdleRequestCallback[] = [];
    window.requestIdleCallback = (callback) => held.push(callback);
    Object.assign(window, {
      runIdle: () =>
        held
          .splice(0)
          .forEach((callback) =>
            callback({ didTimeout: false, timeRemaining: () => 50 }),
          ),
    });
  });
  await page.goto(`${url}#example`);
  await page.waitForLoadState('networkidle');
  expect(requests).toHaveLength(0);
  await page.evaluate(() =>
    (window as unknown as { runIdle(): void }).runIdle(),
  );
  await expect.poll(() => requests.length).toBe(1);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('[data-demo] > *')).toHaveCount(0);
  await openDemo(page);
  expect(requests).toHaveLength(1);
});

test('without requestIdleCallback the fetch waits two seconds', async ({
  page,
}) => {
  const requests = await countRequests(page);
  await page.clock.install();
  await page.addInitScript(() => {
    delete (window as { requestIdleCallback?: unknown }).requestIdleCallback;
  });
  await page.goto(`${url}#example`);
  await page.waitForLoadState('networkidle');
  await page.clock.runFor(1000);
  expect(requests).toHaveLength(0);
  await page.clock.runFor(1500);
  await expect.poll(() => requests.length).toBe(1);
  await expect(page.locator('[data-demo] > *')).toHaveCount(0);
  await openDemo(page);
  expect(requests).toHaveLength(1);
});
