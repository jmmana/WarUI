/** The line rendering (A03) docs demos, used as a reader would. */
import { expect, test } from '@playwright/test';
import { watchPageErrors } from './fixtures/watch-page-errors.js';

test.use({ baseURL: 'http://127.0.0.1:4321' });

for (const id of ['LINE-A03-F06', 'LINE-A03-F22'])
  test(`${id} shows the overshoot badge`, async ({ page }) => {
    const errors = watchPageErrors(page);
    await page.goto(`/components/line-chart/${id}/`);
    await expect(page.getByText(/Overshoot: the curve goes/)).toBeVisible();
    if (id === 'LINE-A03-F22') {
      await page.getByRole('button', { name: 'Clamp on' }).click();
      await expect(page.getByText(/Overshoot: the curve goes/)).toHaveCount(0);
      await page.getByRole('button', { name: 'Clamp off' }).click();
      await expect(page.getByText(/Overshoot: the curve goes/)).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

test('LINE-A03-F17 shows the colour scale', async ({ page }) => {
  const errors = watchPageErrors(page);
  await page.goto('/components/line-chart/LINE-A03-F17/');
  await expect(page.locator('war-line-chart .legend-scale')).toContainText(
    '130,000',
  );
  expect(errors).toEqual([]);
});
