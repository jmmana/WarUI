import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('the columnar engine sums identically across builds, shows the Memory64 fallback and drops cancelled results', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F30/');
  const status = page
    .getByRole('status')
    .filter({ hasText: /Query|Comparison|Running|Comparing|Engine/ });
  await expect(page.getByText(/^Requested build: auto\./)).toBeVisible();

  await page.getByLabel('Engine build').selectOption('wasm32');
  await page.getByRole('button', { name: 'Sum amount' }).click();
  await expect(status).toContainText(/finished: sum = -?\d/);
  await expect(
    page.getByText(/^Result: sum = .*\(wasm32, query/),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Compare builds' }).click();
  await expect(page.getByText(/Same result in both builds: yes\./)).toBeVisible(
    {
      timeout: 30_000,
    },
  );

  await page.getByLabel('Engine build').selectOption('wasm64');
  await page
    .getByRole('checkbox', { name: 'Simulate no Memory64 support' })
    .check();
  await expect(
    page.getByText(
      'Requested build: wasm64. Selected build: wasm32 (fallback: Memory64 unsupported). Capacity: 4 GiB.',
      { exact: false },
    ),
  ).toBeVisible();

  await page
    .getByRole('button', { name: 'Run slow query, then cancel it' })
    .click();
  await expect(status).toContainText(
    /was cancelled; the latest result is from query \d+\./,
  );
  // Announcing completion never moves focus away from the control.
  expect(await page.evaluate(() => document.activeElement?.textContent)).toBe(
    'Run slow query, then cancel it',
  );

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
