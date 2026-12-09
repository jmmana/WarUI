import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('server-side export with document merging', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F52/');
  const result = page.getByRole('status', { name: 'Server result' });
  await page.getByRole('button', { name: 'Export on server' }).click();
  await expect(result).toContainText('Delivered contract-with-grid.pdf');
  await expect(page.locator('pre[aria-label="Request body"]')).toContainText('"appendTo": "contract-123"');
  await page.getByLabel('Server fails').check();
  await page.getByRole('button', { name: 'Export on server' }).click();
  await expect(result).toContainText('Export failed: The export server answered 503');
  await expect(page.getByRole('log', { name: 'Server events' })).toContainText('failed');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', '501');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
