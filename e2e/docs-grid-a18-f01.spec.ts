import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('toggles pivot mode and restores the flat view', async ({ page }) => {
  await page.goto('/components/grid/GRID-A18-F01/');
  const toggle = page.getByRole('switch', { name: 'Pivot mode' });
  const status = page.getByRole('status', { name: 'Pivot announcement' });
  const table = page.getByRole('table', { name: 'Orders' });
  const log = page.getByRole('log', { name: 'Pivot event log' });
  await expect(status).toHaveText('Pivot mode off, 5000 rows');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await toggle.check();
  await expect(status).toHaveText('Pivot mode on, 6 summary rows');
  await expect(table.getByRole('row')).toHaveCount(7);
  await expect(toggle).toBeFocused();
  await expect(log.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Reset to flat view' }).click();
  await expect(status).toHaveText('Pivot mode off, 5000 rows');
  await expect(toggle).not.toBeChecked();
  await expect(log.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Reset to flat view' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(2);
});
