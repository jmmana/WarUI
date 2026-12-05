import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('extending the range keeps width and sort, and a rename keeps state', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A03-F11/');
  const table = page.getByRole('table', { name: 'Monthly report' });
  await expect(table.getByRole('columnheader')).toHaveCount(4);
  await page.getByRole('button', { name: 'Widen Jan' }).click();
  await page.getByRole('button', { name: 'Sort by Jan' }).click();
  await page.getByLabel('Month range').evaluate((el: HTMLInputElement) => {
    el.value = '5';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(table.getByRole('columnheader')).toHaveCount(6);
  const jan = table.locator('th[data-col-id="jan"]');
  await expect(jan).toHaveAttribute('data-width', '200');
  await expect(jan).toHaveAttribute('aria-sort', 'ascending');
  await expect(
    page.getByRole('status', { name: 'Column changes' }),
  ).toContainText('Added: apr, may');
  await page.getByRole('button', { name: 'Rename Jan header' }).click();
  await expect(jan).toHaveText('January');
  await expect(jan).toHaveAttribute('data-width', '200');
  await page.getByRole('button', { name: 'Reset column state' }).click();
  await expect(jan).toHaveAttribute('data-width', '80');
  if (browserName !== 'firefox') {
    const results = await new AxeBuilder({ page })
      .include('#preview')
      .analyze();
    expect(results.violations).toEqual([]);
  }
});
