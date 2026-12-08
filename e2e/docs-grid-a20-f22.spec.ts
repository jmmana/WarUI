import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('previews the diff, commits an upsert and undoes it exactly', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F22/');
  const preview = page.getByText(
    'Preview: 5 inserted, 40 updated, 0 unchanged, 0 deleted',
  );
  await expect(preview).toBeVisible();
  await expect(page.getByText('50 rows')).toBeVisible();
  const undo = page.getByRole('button', { name: 'Undo import' });
  await expect(undo).toBeDisabled();
  await expect(undo).toHaveAccessibleDescription('There is no import to undo.');
  await page.getByRole('button', { name: 'Commit import' }).click();
  await expect(
    page.getByText('Committed: 5 inserted, 40 updated'),
  ).toBeVisible();
  await expect(page.getByText('55 rows')).toBeVisible();
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(page.getByText('Import undone')).toBeVisible();
  await expect(page.getByText('50 rows')).toBeVisible();
  await expect(undo).toBeDisabled();
});

test('replace reports deleted rows and a later edit disables undo with a reason', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F22/');
  await page.getByLabel('Mode').selectOption('replace');
  await expect(
    page.getByText('Preview: 45 inserted, 0 updated, 0 unchanged, 50 deleted'),
  ).toBeVisible();
  await page.getByLabel('Mode').selectOption('upsert');
  await page.getByLabel('Update only mapped fields').check();
  await page.getByRole('button', { name: 'Commit import' }).click();
  await page.getByRole('button', { name: 'Edit SKU-001' }).click();
  const undo = page.getByRole('button', { name: 'Undo import' });
  await expect(undo).toBeDisabled();
  await expect(undo).toHaveAccessibleDescription(/SKU-001.*edited/);
});
