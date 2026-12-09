import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('mirrors the filters', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F07/');
  const first = page.getByRole('grid', { name: 'This year' });
  const second = page.getByRole('grid', { name: 'Last year' });
  const boxes = page.getByRole('searchbox', { name: 'Filter Customer' });
  await boxes.first().fill('Cobalt');
  await expect(boxes.nth(1)).toHaveValue('Cobalt');
  await expect(second.getByRole('gridcell', { name: 'Acme' })).toHaveCount(0);
});
