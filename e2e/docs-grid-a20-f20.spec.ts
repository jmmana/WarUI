import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('imports a JSON payload and reports parse errors with a position', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F20/');
  await expect(
    page.getByText('2 rows, mapped columns: id, name, city'),
  ).toBeVisible();
  await page.getByLabel('Sample payload').selectOption('schema');
  await expect(
    page.getByText('1 rows, mapped columns: id, name, joined'),
  ).toBeVisible();
  const area = page.getByLabel('JSON payload');
  await area.fill('[{"id": 1,]');
  const alert = page.getByRole('alert').filter({ hasText: 'Invalid JSON' });
  await expect(alert).toContainText('line 1, column 11 (offset 10)');
  await expect(area).toHaveAttribute('aria-describedby', 'json-import-error');
});
