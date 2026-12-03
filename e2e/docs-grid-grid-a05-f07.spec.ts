import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('rejects ASTs that filter on salary or reference an undeclared field', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F07/');
  const filter = page.getByLabel('Filter salary');
  await expect(filter).toHaveAttribute('aria-disabled', 'true');
  await filter.focus();
  await expect(page.getByRole('tooltip')).toContainText('display only');
  await page.getByRole('button', { name: 'Validate' }).click();
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('FIELD_UNKNOWN at ast.sort[0].columnId');
  await expect(alert).toContainText(
    'FIELD_NOT_FILTERABLE at ast.filter.columnId',
  );
  await page.getByLabel('Custom AST').fill('{"sort":[{"columnId":"name"}]}');
  await page.getByRole('button', { name: 'Validate' }).click();
  await expect(
    page.getByRole('status', { name: 'Validation result' }),
  ).toHaveText('Valid AST');
});
