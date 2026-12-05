import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('grids stay isolated and disposing one leaves the others working', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F25/');
  await page.getByRole('button', { name: 'Sort grid 1' }).click();
  await page.getByRole('button', { name: 'Select in grid 3' }).click();
  await expect(
    page.getByText('grid-1: r6 r5 r4 r3 r2 r1; selected: 0'),
  ).toBeVisible();
  await expect(
    page.getByText('grid-2: r1 r2 r3 r4 r5 r6; selected: 0'),
  ).toBeVisible();
  await expect(
    page.getByText('grid-3: r1 r2 r3 r4 r5 r6; selected: 1'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Dispose grid 2' }).click();
  await expect(page.getByText('grid-2: disposed')).toBeVisible();
  await page.getByRole('button', { name: 'Sort grid 4' }).click();
  await expect(
    page.getByText('grid-4: r6 r5 r4 r3 r2 r1; selected: 0'),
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
