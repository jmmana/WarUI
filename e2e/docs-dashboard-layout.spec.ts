import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('closes vertical gaps and emits one layoutChange on removal', async ({
  page,
}) => {
  await page.goto('/components/dashboard/DASH-A01-F13/');
  const board = page.getByRole('list', { name: 'Dashboard' });
  const item = (id: string) => board.locator(`li[data-id="${id}"]`);
  await expect(item('D')).toHaveAttribute('data-y', '2');
  await expect(item('H')).toHaveAttribute('data-y', '4');
  await expect(item('H')).toHaveAttribute('data-x', '0');
  await page.getByRole('button', { name: 'Remove A', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Layout change' })).toHaveText(
    'layoutChange: 2 moved (D, H)',
  );
  await expect(item('D')).toHaveAttribute('data-y', '0');
  await expect(item('H')).toHaveAttribute('data-y', '3');
  await page.getByLabel('Compaction type').selectOption('none');
  await page.getByRole('button', { name: 'Reset layout' }).click();
  await expect(item('D')).toHaveAttribute('data-y', '4');
});

test('packs tiles left, queues new tiles and keeps logical x in RTL', async ({
  page,
}) => {
  await page.goto('/components/dashboard/DASH-A01-F14/');
  const board = page.getByRole('list', { name: 'Status board' });
  const item = (id: string) => board.locator(`li[data-id="${id}"]`);
  await expect(item('c')).toHaveAttribute('data-x', '5');
  await expect(item('t')).toHaveAttribute('data-x', '5');
  await page.getByRole('button', { name: 'Add tile' }).click();
  await expect(item('tile-1')).toHaveAttribute('data-x', '7');
  await page.getByLabel('Right-to-left').check();
  await expect(board).toHaveAttribute('dir', 'rtl');
  await expect(item('c')).toHaveAttribute('data-x', '5');
  await page.getByLabel('Compaction type').selectOption('vertical');
  await expect(item('c')).toHaveAttribute('data-x', '5');
  await expect(item('c')).toHaveAttribute('data-y', '0');
});

test('places items in free cells, defers to collisionMode and collapses holes', async ({
  page,
}) => {
  await page.goto('/components/dashboard/DASH-A01-F15/');
  const board = page.getByRole('list', { name: 'Wall layout' });
  const item = (id: string) => board.locator(`li[data-id="${id}"]`);
  const height = page.getByRole('status', { name: 'Container height' });
  await expect(height).toHaveText('Container height: 7 rows');
  await page.getByRole('button', { name: 'Place 2x2 item' }).click();
  await expect(item('item-1')).toHaveAttribute('data-x', '3');
  await expect(item('item-1')).toHaveAttribute('data-y', '2');
  await page.getByLabel('Row').fill('12');
  await page.getByRole('button', { name: 'Place 2x2 item' }).click();
  await expect(height).toHaveText('Container height: 14 rows');
  await page.getByLabel('Compaction type').selectOption('vertical');
  await expect(height).toHaveText('Container height: 9 rows');
  await page.getByLabel('Compaction type').selectOption('none');
  await page.getByLabel('Column').fill('0');
  await page.getByLabel('Row').fill('0');
  await page.getByLabel('Collision mode').selectOption('overlap');
  await page.getByRole('button', { name: 'Place 2x2 item' }).click();
  await expect(item('top')).toHaveAttribute('data-y', '0');
  await page.getByLabel('Collision mode').selectOption('push');
  await page.getByRole('button', { name: 'Place 2x2 item' }).click();
  await expect(item('top')).not.toHaveAttribute('data-y', '0');
});