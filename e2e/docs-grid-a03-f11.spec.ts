import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('extending the range keeps width and sort, and a rename keeps state', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A03-F11/');
  const table = page.getByRole('grid', { name: 'Monthly report' });
  await expect(table.getByRole('columnheader')).toHaveCount(4);
  await page.getByRole('button', { name: 'Widen Jan' }).click();
  await page.getByRole('button', { name: 'Sort by Jan' }).click();
  await page.getByLabel('Month range').evaluate((el: HTMLInputElement) => {
    el.value = '5';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(table.getByRole('columnheader')).toHaveCount(6);
  const jan = table.getByRole('columnheader', { name: /^Jan/ });
  const state = page.locator('pre[aria-label="Column state"]');
  await expect(state).toContainText('jan: width 200, asc');
  await expect(jan).toHaveAttribute('aria-sort', 'ascending');
  await expect(
    page.getByRole('status', { name: 'Column changes' }),
  ).toContainText('Added: apr, may');
  await page.getByRole('button', { name: 'Rename Jan header' }).click();
  await expect(
    table.getByRole('columnheader', { name: /January/ }),
  ).toBeVisible();
  await expect(state).toContainText('jan: width 200, asc');
  await page.getByRole('button', { name: 'Reset column state' }).click();
  await expect(state).toContainText('jan: width 80');
  await expect(state).not.toContainText('asc');
  if (browserName !== 'firefox') {
    const results = await new AxeBuilder({ page })
      .include('#preview')
      .analyze();
    expect(results.violations).toEqual([]);
  }
});
