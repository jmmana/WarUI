import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('names the grid by its caption and describes it', async ({ page }) => {
  await page.goto('/components/grid/GRID-A23-F02/');
  const grid = page.getByRole('grid', { name: 'Open invoices' });
  await expect(grid).toHaveAccessibleDescription(
    'Invoices waiting for payment, newest first.',
  );
});
