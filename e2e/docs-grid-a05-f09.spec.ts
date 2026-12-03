import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('coerces locale input, adds offsets and honours strict mode', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F09/');
  const amount = page.getByRole('status', { name: 'Amount preview' });
  const when = page.getByRole('status', { name: 'Datetime preview' });
  await expect(amount).toHaveText('1000.50');
  await expect(when).toHaveText('2024-03-10T02:30:00+00:00');
  await page.getByLabel('User timezone').selectOption('America/New_York');
  await expect(when).toHaveText('2024-03-10T03:30:00-04:00');
  await page.getByLabel('Strict mode', { exact: true }).check();
  await expect(amount).toHaveText('TYPE_MISMATCH');
  await expect(when).toHaveText('TYPE_MISMATCH');
});
