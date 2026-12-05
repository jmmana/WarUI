import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('refreshCells repaints mutated cells and redrawRows keeps focus', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A03-F10/');
  const table = page.getByRole('table', { name: 'Items' });
  const price = table.locator('td[data-row="r1"][data-col="price"]');
  await expect(price).toHaveText('1');
  await page.getByRole('button', { name: 'Mutate prices now' }).click();
  await expect(price).toHaveText('1');
  await page.getByLabel('Call refreshCells after each mutation').check();
  await page.getByRole('button', { name: 'Mutate prices now' }).click();
  await expect(price).not.toHaveText('1');
  await expect(
    page.getByRole('status', { name: 'Refresh status' }),
  ).toContainText('Refreshed');
  await price.focus();
  await page.getByRole('button', { name: 'redrawRows' }).click();
  await expect(
    table.locator('td[data-row="r1"][data-col="price"]'),
  ).toBeFocused();
  if (browserName !== 'firefox') {
    const results = await new AxeBuilder({ page })
      .include('#preview')
      .analyze();
    expect(results.violations).toEqual([]);
  }
});
