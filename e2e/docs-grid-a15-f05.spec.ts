import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('marks both date cells and the row header for a cross-field error', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F05/');
  const status = page.getByRole('status', { name: 'Row validation status' });
  await expect(status).toHaveText('1 invalid rows');
  const start = page.getByLabel('Start date for Alpha');
  const end = page.getByLabel('End date for Alpha');
  await end.fill('2024-01-01');
  await end.press('Tab');
  await expect(status).toHaveText('2 invalid rows');
  await expect(start).toHaveAttribute('aria-invalid', 'true');
  await expect(end).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('rowheader', { name: 'Alpha' })).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await start.fill('2023-01-01');
  await start.press('Tab');
  await expect(status).toHaveText('1 invalid rows');
  await expect(end).toHaveAttribute('aria-invalid', 'false');
  await expect(page.getByLabel('Phone for Beta')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
});
