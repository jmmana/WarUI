import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('soft deletes a selected row and restores it with undo', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F23/');
  const grid = page.getByRole('grid', { name: 'Contacts' });
  await grid.getByRole('gridcell', { name: 'Ada Lopez', exact: true }).click();
  await page.getByRole('button', { name: 'Delete selected' }).click();
  await expect(
    page.getByRole('status', { name: 'Delete announcement' }),
  ).toContainText('1 row deleted');
  await expect(
    grid.getByRole('gridcell', { name: /Deleted: Ada Lopez/ }),
  ).toBeVisible();
  await expect(
    page.locator('pre[aria-label="Pending delete changes"]'),
  ).toContainText('"type": "delete"');
  await page.getByRole('button', { name: 'Undo delete' }).click();
  await expect(
    grid.getByRole('gridcell', { name: 'Ada Lopez', exact: true }),
  ).toBeVisible();
});

test('asks for confirmation with a safe default and removes rows when soft delete is off', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F23/');
  await page.getByLabel('Confirmation dialog').check();
  await page.getByLabel('Soft delete').uncheck();
  const grid = page.getByRole('grid', { name: 'Contacts' });
  await grid.getByRole('gridcell', { name: 'Ben Carter', exact: true }).click();
  await page.getByRole('button', { name: 'Delete selected' }).click();
  const dialog = page.getByRole('dialog', { name: 'Confirm delete' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(
    page.getByRole('status', { name: 'Delete announcement' }),
  ).toHaveText('Delete cancelled');
  await page.getByRole('button', { name: 'Delete selected' }).click();
  await page
    .getByRole('dialog', { name: 'Confirm delete' })
    .getByRole('button', { name: 'Delete', exact: true })
    .click();
  await expect(
    grid.getByRole('gridcell', { name: 'Ben Carter', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo delete' }).click();
  await expect(
    grid.getByRole('gridcell', { name: 'Ben Carter', exact: true }),
  ).toBeVisible();
});
