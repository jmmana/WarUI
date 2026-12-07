import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('pages through 500 tickets and toggles button states', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A19-F01/');
  const table = page.getByRole('grid', { name: 'Tickets' });
  const nav = page.getByRole('navigation', { name: 'Pagination' });
  await expect(table).toHaveAttribute('aria-rowcount', '26');
  await expect(nav.getByRole('status')).toContainText('Rows 1–25 of 500');
  await expect(nav.getByRole('button', { name: 'First page' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await nav.getByRole('button', { name: 'Next page' }).click();
  await expect(nav.getByRole('status')).toContainText('Rows 26–50 of 500');
  await expect(nav.getByRole('button', { name: 'First page' })).toHaveAttribute(
    'aria-disabled',
    'false',
  );
  await nav.getByRole('button', { name: 'Last page' }).click();
  await expect(nav.getByRole('status')).toContainText('Rows 476–500 of 500');
  await expect(nav.getByRole('button', { name: 'Next page' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await page.getByLabel('Enable pagination').uncheck();
  await expect(table).toHaveAttribute('aria-rowcount', '501');
  await expect(
    page.getByRole('navigation', { name: 'Pagination' }),
  ).toHaveCount(0);
});
