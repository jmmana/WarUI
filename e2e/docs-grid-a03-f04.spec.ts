import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows a loading overlay that hides or dims the rows', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F04/');
  const grid = page.getByRole('grid', { name: 'Products' });
  const status = page.getByRole('status', { name: 'Loading overlay' });
  const cell = grid.getByRole('gridcell', { name: 'Row 1', exact: true });
  await expect(cell).toBeVisible();
  await expect(grid).toHaveAttribute('aria-busy', 'false');
  await page.getByLabel('Loading message').fill('Refreshing data');
  await page.getByLabel('Loading', { exact: true }).check();
  await expect(status).toContainText('Refreshing data');
  await expect(grid).toHaveAttribute('aria-busy', 'true');
  await expect(cell).toBeHidden();
  await page.getByLabel('Loading overlay mode').selectOption('dim');
  await expect(cell).toBeVisible();
  await page.getByLabel('Loading', { exact: true }).uncheck();
  await expect(status).toHaveText('');
  await expect(grid).toHaveAttribute('aria-busy', 'false');
});

test('simulates a two second fetch', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F04/');
  const grid = page.getByRole('grid', { name: 'Products' });
  await page.getByRole('button', { name: 'Simulate 2-second fetch' }).click();
  await expect(grid).toHaveAttribute('aria-busy', 'true');
  await expect(grid).toHaveAttribute('aria-busy', 'false', { timeout: 6000 });
});
