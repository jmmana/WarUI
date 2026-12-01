import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('imports contacts with automatic and manual header mapping', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F18/');
  await page.getByRole('button', { name: 'Import CSV' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Map E-mail (1)')).toHaveValue('email');
  await dialog.getByLabel('Map Full name (2)').selectOption('name');
  await dialog.getByRole('button', { name: 'Confirm import' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole('table', { name: 'Imported contacts' }),
  ).toContainText('Ada Lovelace');
});
