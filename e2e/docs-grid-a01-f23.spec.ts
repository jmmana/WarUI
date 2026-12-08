import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('scrolls to a row id and restores the saved logical position', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F23/');
  const info = page.getByRole('status', { name: 'Viewport' });
  await page.getByRole('button', { name: 'Scroll to row' }).click();
  await expect(info).toContainText('"anchorRowId":"25000"');
  await page.getByRole('button', { name: 'Save viewport' }).click();
  await page.getByRole('button', { name: 'Toggle row heights' }).click();
  await page.getByRole('button', { name: 'Restore viewport' }).click();
  await expect(info).toContainText('"anchorRowId":"25000"');
  await expect(
    page
      .getByRole('grid', { name: 'People' })
      .locator('[aria-rowindex="25002"]'),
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
