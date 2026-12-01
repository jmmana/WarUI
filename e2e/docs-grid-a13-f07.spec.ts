import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows every error code with a tooltip, details and locale switch', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A13-F07/');
  const table = page.getByRole('table', { name: 'Error values' });
  const div = table.getByRole('cell', { name: '#DIV/0!', exact: true });
  await expect(div).toHaveAttribute('title', /Division/);
  await expect(page.getByRole('status', { name: 'Error count' })).toHaveText(
    '9 error values',
  );
  await page.getByLabel('Error type').selectOption('#VALUE!');
  await expect(
    page.getByRole('region', { name: 'Error details' }),
  ).toContainText('Fix:');
  await page.getByLabel('Locale').selectOption('es');
  await expect(
    table.getByRole('cell', { name: '#DIV/0!', exact: true }),
  ).toHaveAttribute('title', /Divisi/);
  await page.getByLabel('Custom error renderer').check();
  await expect(
    table.getByRole('cell', { name: '\u26a0 #DIV/0!', exact: true }),
  ).toBeVisible();
});
