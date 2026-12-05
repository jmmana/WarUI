import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('custom renderers per state, runtime switch and the empty CTA', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A03-F07/');
  const custom = page.locator('[data-custom-overlay]');
  await expect(custom).toContainText('No orders yet');
  if (browserName !== 'firefox') {
    const results = await new AxeBuilder({ page })
      .include('#preview')
      .analyze();
    expect(results.violations).toEqual([]);
  }
  await page.getByLabel('Preview state').selectOption('loading');
  await expect(custom).toContainText('Fetching orders');
  await page.getByLabel('Preview state').selectOption('error');
  await expect(custom).toContainText('Custom error: Failed to load rows');
  await page.getByLabel('Use custom renderers').uncheck();
  await expect(custom).toHaveCount(0);
  await page.getByLabel('Use custom renderers').check();
  await page.getByLabel('Preview state').selectOption('noRows');
  await page.getByRole('button', { name: 'Add sample rows' }).click();
  await expect(custom).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'Row count' })).toHaveText(
    '2 rows',
  );
});
