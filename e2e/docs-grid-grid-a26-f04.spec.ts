import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('mirrors the selection and the filters of a group', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F04/');
  const first = page.getByRole('grid', { name: 'This year' });
  const second = page.getByRole('grid', { name: 'Last year' });
  await first.getByRole('gridcell', { name: 'Brightwave' }).first().click();
  await expect(second.locator('[role=row][aria-selected=true]')).toHaveCount(1);
  const boxes = page.getByRole('searchbox', { name: 'Filter Customer' });
  await boxes.first().fill('Cobalt');
  await expect(boxes.nth(1)).toHaveValue('Cobalt');
  await expect(second.getByRole('gridcell', { name: 'Acme' })).toHaveCount(0);
});
