import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('builds (priority high OR overdue) AND NOT bot and updates the grid', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F04/');
  const status = page.getByRole('status', { name: 'Result count' });
  const tree = page.getByRole('tree', { name: 'Filter builder' });
  const item = (name: string) =>
    tree.getByRole('treeitem', { name, exact: true });
  await expect(status).toHaveText('6 of 6 tickets');
  await page.getByRole('button', { name: 'Add group' }).click();
  await page.getByLabel('Condition').selectOption('Priority is high');
  await page.getByRole('button', { name: 'Add condition' }).click();
  await page.getByLabel('Condition').selectOption('Is overdue');
  await page.getByRole('button', { name: 'Add condition' }).click();
  await page.getByRole('button', { name: 'Toggle group operator' }).click();
  await expect(item('OR group')).toBeVisible();
  await expect(status).toHaveText('4 of 6 tickets');
  await item('AND group').click({ position: { x: 4, y: 4 } });
  await page.getByLabel('Condition').selectOption('Assigned to bot');
  await page.getByRole('button', { name: 'Add condition' }).click();
  await item('Assigned to bot').click({ position: { x: 4, y: 4 } });
  await page.getByRole('button', { name: 'Wrap in NOT' }).click();
  await expect(item('NOT')).toBeVisible();
  await expect(status).toHaveText('2 of 6 tickets');
  await page.getByRole('button', { name: 'Add condition' }).click();
  await expect(page.getByRole('alert')).toContainText('exactly one child');
  await page.getByRole('button', { name: 'Delete node' }).click();
  await expect(status).toHaveText('4 of 6 tickets');
  await page.getByRole('button', { name: 'Undo delete' }).click();
  await expect(status).toHaveText('2 of 6 tickets');
  await page.getByRole('button', { name: 'Toggle tree/JSON view' }).click();
  await expect(page.getByRole('region', { name: 'Filter AST' })).toContainText(
    '"type": "not"',
  );
});
