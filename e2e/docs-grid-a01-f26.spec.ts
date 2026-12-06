import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('dev mode shows timings, flags a mutating getter and makes no network requests', async ({
  page,
  browserName,
}) => {
  const requests: string[] = [];
  await page.goto('/components/grid/GRID-A01-F26/');
  page.on('request', (request) => {
    if (!request.url().startsWith('data:')) requests.push(request.url());
  });
  await page.getByLabel('Dev mode').check();
  await page.getByLabel('Inject a mutating valueGetter').check();
  await page.getByRole('button', { name: 'Apply heavy filter' }).click();
  await expect(page.getByText('rowModel:')).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Diagnostics status' }),
  ).toContainText('Invariant violation getter-mutated-row in column age');
  requests.splice(0);
  await page.getByRole('button', { name: 'Export diagnostics JSON' }).click();
  await expect(
    page.locator('pre[aria-label="Exported diagnostics"]'),
  ).toContainText('"stageTimings"');
  expect(requests).toEqual([]);
  // Firefox on Linux crashes in the axe scan (#1829); Chromium and WebKit still run it.
  if (browserName === 'firefox') return;
  expect(
    (
      await new AxeBuilder({ page }).setLegacyMode().analyze()
    ).violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    ),
  ).toEqual([]);
});
