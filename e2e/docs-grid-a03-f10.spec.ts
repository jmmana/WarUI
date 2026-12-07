import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('refreshCells repaints mutated cells and redrawRows keeps focus', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A03-F10/');
  const table = page.getByRole('grid', { name: 'Items' });
  const priceCell =
    '[role=row][aria-rowindex="2"] [role=gridcell][aria-colindex="2"]';
  const price = table.locator(priceCell);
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
  await page.keyboard.press('r');
  await expect(table.locator(priceCell)).toBeFocused();
  if (browserName !== 'firefox') {
    const results = await new AxeBuilder({ page })
      .include('#preview')
      .analyze();
    expect(results.violations).toEqual([]);
  }
});
