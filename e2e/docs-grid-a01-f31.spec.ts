import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('an atom update re-sorts the grid and the filter does not re-render the sort subscriber', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F31/');
  await page.getByRole('button', { name: 'Sort descending (atom)' }).click();
  await expect(page.getByRole('status', { name: 'Row order' })).toContainText(
    'Rows: r6 r5 r4 r3 r2 r1',
  );
  await expect(page.getByText('Sort indicator: qty desc')).toBeVisible();
  await expect(
    page.getByText('Sort renders: 1; filter renders: 0'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Filter odd rows (atom)' }).click();
  await expect(page.getByRole('status', { name: 'Row order' })).toContainText(
    'Rows: r6 r4 r2',
  );
  await expect(
    page.getByText('Sort renders: 1; filter renders: 1'),
  ).toBeVisible();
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
