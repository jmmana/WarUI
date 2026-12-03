import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows only allowed operators and rejects a disallowed AST node', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F08/');
  const menu = page.getByRole('listbox', { name: 'Allowed operators' });
  await page.getByLabel('Field').selectOption('notes');
  await expect(menu.getByRole('option')).toHaveCount(2);
  await page.getByLabel('Field').selectOption('subject');
  await expect(menu.getByRole('option')).toHaveCount(3);
  await page.getByLabel('Allow contains on text type').uncheck();
  await expect(menu.getByRole('option')).toHaveCount(2);
  await page.getByRole('button', { name: 'Validate' }).click();
  await expect(
    page.getByRole('status', { name: 'Validation result' }),
  ).toHaveText('OPERATOR_NOT_ALLOWED at filter.op');
  await page
    .getByLabel('AST to validate')
    .fill('{"field":"notes","op":"eq","value":"x"}');
  await page.getByRole('button', { name: 'Validate' }).click();
  await expect(
    page.getByRole('status', { name: 'Validation result' }),
  ).toHaveText('Valid');
});
