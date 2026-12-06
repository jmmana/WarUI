import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('control changes update the grid and the source together', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A30-F01/');
  const grid = page.getByRole('grid', { name: 'People' });
  await expect(grid).toBeVisible();
  const status = page.getByRole('status', { name: 'Example change' });
  await expect(status).toContainText('20 rows');
  await page.getByLabel('Row count').selectOption('1000');
  await expect(status).toContainText('1000 rows');
  await expect(page.getByRole('grid', { name: 'People' })).toHaveAttribute(
    'aria-rowcount',
    '1001',
  );
  await page.getByRole('tab', { name: 'Source', exact: true }).click();
  await expect(
    page.getByRole('tabpanel', { name: 'Source', exact: true }),
  ).toContainText('length: 1000');
  await page.getByRole('tab', { name: 'API', exact: true }).click();
  await expect(page.getByRole('link', { name: 'createGrid' })).toBeVisible();
});

test('shows the empty state for zero rows and reset restores defaults', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A30-F01/');
  await page.getByLabel('Row count').selectOption('0');
  await expect(page.getByText('No rows to show')).toBeVisible();
  await page.getByRole('button', { name: 'Reset example' }).click();
  await expect(
    page.getByRole('status', { name: 'Example change' }),
  ).toContainText('20 rows');
});

test('tabs support arrow-key navigation', async ({ page }) => {
  await page.goto('/components/grid/GRID-A30-F01/');
  const preview = page.getByRole('tab', { name: 'Preview', exact: true });
  await preview.focus();
  await preview.press('ArrowRight');
  await expect(
    page.getByRole('tab', { name: 'Source', exact: true }),
  ).toBeFocused();
});
