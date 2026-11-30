import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('creates the same grid in the page and in a worker', async ({ page }) => {
  await page.goto('/components/grid/GRID-A01-F01/');
  const status = page.getByRole('status', { name: 'Grid status' });
  await expect(status).toHaveText('50 rows');
  await page.getByRole('button', { name: 'Dispose instance' }).click();
  await expect(status).toHaveText('GridDisposedError');
  await page.getByLabel('Environment').selectOption('worker');
  await page.getByRole('button', { name: 'Create instance' }).click();
  await expect(status).toHaveText('50 rows');
  await expect(
    page.getByRole('region', { name: 'Headless grid output' }),
  ).toContainText('Product 50');
  await page.getByRole('button', { name: 'Dispose instance' }).click();
  await expect(status).toHaveText('GridDisposedError');
});

test('rejects duplicate columns and preserves the last good model', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F02/');
  const editor = page.getByLabel('Column definitions (JSON)');
  const table = page.getByRole('table', { name: 'Orders' });
  await expect(
    table.getByRole('columnheader', { name: 'Customer' }),
  ).toBeVisible();
  await editor.fill(
    '[{"id":"Order","field":"id"},{"id":"Order","field":"id"}]',
  );
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(
    'columns[1].id: duplicate',
  );
  await expect(
    table.getByRole('columnheader', { name: 'Customer' }),
  ).toBeVisible();
  await editor.fill('[{"id":"Quantity","field":"quantity"}]');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(table.getByRole('columnheader')).toHaveText('Quantity');
});

test('inspects state references and rejects direct mutation', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F03/');
  const status = page.getByRole('status', { name: 'Snapshot changes' });
  const tree = page.getByRole('tree', { name: 'State references' });
  const columns = tree.getByRole('treeitem', { name: /columns/ });
  const original = await columns.textContent();
  await page.getByRole('button', { name: 'Sort by price' }).click();
  await expect(status).toHaveText('Version 1. Changed: query.');
  await expect(columns).toHaveText(original ?? '');
  await columns.focus();
  await columns.press('ArrowDown');
  await expect(tree.getByRole('treeitem', { name: /query/ })).toBeFocused();
  await page.getByRole('button', { name: 'Attempt direct mutation' }).click();
  await expect(status).toHaveText('TypeError');
});

test('updates subscribed widgets selectively and unsubscribes', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F04/');
  const sort = page.getByRole('status', { name: 'Sort model' });
  const selection = page.getByRole('status', { name: 'Selection' });
  await page.getByRole('checkbox', { name: 'Select row 3' }).check();
  await expect(selection).toContainText('1 (2 updates)');
  await expect(sort).toContainText('none (1 updates)');
  await page.getByRole('button', { name: 'Sort by price' }).click();
  await expect(sort).toContainText('price asc (2 updates)');
  await page.getByRole('button', { name: 'Unsubscribe sort widget' }).click();
  await page.getByRole('button', { name: 'Sort by name' }).click();
  await expect(sort).toContainText('price asc (2 updates)');
});
