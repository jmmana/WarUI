import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('cancels requests that are out of range, outdated or destroyed and discards late responses', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F16/');
  const log = page.getByRole('log', { name: 'Request log' });
  const timeout = { timeout: 10000 };
  await expect(log).toContainText('Request 1 rows 0-10: loaded');
  await page
    .getByRole('button', { name: 'Request rows 10 to 20', exact: true })
    .click();
  await expect(log).toContainText('Request 2 rows 10-20: pending');
  await page
    .getByRole('button', { name: 'Request rows 50 to 60', exact: true })
    .click();
  await expect(log).toContainText(
    'Request 2 rows 10-20: cancelled: outOfRange',
  );
  await expect(log).toContainText('Request 3 rows 50-60: pending');
  await page
    .getByRole('button', { name: 'Change filter', exact: true })
    .click();
  await expect(log).toContainText(
    'Request 3 rows 50-60: cancelled: modelChanged',
  );
  await page.getByLabel('Source honours signal').uncheck();
  await page
    .getByRole('button', { name: 'Request rows 10 to 20', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Request rows 50 to 60', exact: true })
    .click();
  await expect(log).toContainText('Request 4 rows 10-20: discarded', timeout);
  await page
    .getByRole('button', { name: 'Request rows 20 to 30', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Destroy and recreate grid', exact: true })
    .click();
  await expect(log).toContainText('rows 20-30: cancelled: destroyed');
});
