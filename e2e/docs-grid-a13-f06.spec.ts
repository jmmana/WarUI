import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows #CYCLE! with the path and restores values when broken', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A13-F06/');
  const table = page.getByRole('grid', { name: 'Formula cells' });
  const path = page.getByRole('status', { name: 'Cycle path' });
  await expect(table.getByRole('gridcell').nth(2)).toHaveText('11');
  await expect(path).toHaveText('No cycles');
  await page.getByRole('button', { name: 'Create cycle' }).click();
  await expect(table.getByRole('gridcell', { name: '#CYCLE!' })).toHaveCount(3);
  await expect(path).toHaveText('A1 \u2192 C1 \u2192 B1 \u2192 A1');
  await page.getByRole('button', { name: 'Break cycle' }).click();
  await expect(table.getByRole('gridcell').nth(0)).toHaveText('5');
  await expect(table.getByRole('gridcell').nth(1)).toHaveText('10');
  await expect(table.getByRole('gridcell').nth(2)).toHaveText('11');
});
