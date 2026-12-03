import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('binds a literal label and title, and rejects string templates', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F04/');
  const table = page.getByRole('table', { name: 'Status templates' });
  await expect(table.getByRole('status')).toHaveText('<b>Review</b>');
  await expect(table.locator('b')).toHaveCount(0);
  await page.getByLabel('Bind to title attribute').check();
  await expect(table.getByRole('status')).toHaveAttribute(
    'title',
    '<b>Review</b>',
  );
  await page.getByLabel('Template source').selectOption('string');
  await expect(page.getByRole('alert')).toHaveText(
    'String cell templates are unsupported. Use an element descriptor.',
  );
});
