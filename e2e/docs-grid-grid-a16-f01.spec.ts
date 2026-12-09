import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('groups the orders, announces collapsed group positions, and restores flat order', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A16-F01/');
  const tree = page.getByRole('treegrid', { name: 'Orders' });
  const east = tree.getByRole('row', { name: 'East (250)' });
  await expect(east).toHaveAttribute('aria-level', '1');
  await expect(east).toHaveAttribute('aria-expanded', 'false');
  await expect(east).toHaveAttribute('aria-posinset', '1');
  await expect(east).toHaveAttribute('aria-setsize', '2');
  await page.getByLabel('Group by').selectOption('product');
  await expect(tree.getByRole('row', { name: 'Ink (167)' })).toBeVisible();
  await page.getByLabel('Show child count').uncheck();
  await expect(
    tree.getByRole('row', { name: 'Ink', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Group by').selectOption('');
  const flat = page.getByRole('grid', { name: 'Orders' });
  await expect(flat).toHaveAttribute('aria-rowcount', '501');
  await expect(flat.locator('[role=row][data-row="0"]')).toContainText(
    'Order 1',
  );
  await expect(flat.locator('[role=row][data-row="0"]')).toContainText('East');
});
