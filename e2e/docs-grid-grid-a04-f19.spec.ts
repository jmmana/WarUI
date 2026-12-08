import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('isolates a failed block, retries it and heals', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F19/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  const status = page.getByRole('status', { name: 'Block status' });
  await expect(status).toHaveText('1 failed block');
  await expect(page.getByRole('alert')).toContainText(
    'Timeout: <b>block 3</b>',
  );
  await expect(
    grid.getByRole('gridcell', { name: 'Customer 1', exact: true }),
  ).toBeVisible();
  await expect(grid).toHaveAttribute('aria-rowcount', '92');
  const retry = page.getByRole('button', {
    name: 'Retry loading rows 31 to 40',
  });
  await retry.click();
  await expect(status).toHaveText('1 failed block');
  await page.getByRole('button', { name: 'Heal server' }).click();
  await page
    .getByRole('button', { name: 'Retry loading rows 31 to 40' })
    .click();
  await expect(status).toHaveText('No failed blocks');
  await expect(grid).toHaveAttribute('aria-rowcount', '101');
});

test('uses a custom error renderer and retries all failed blocks', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F19/');
  const status = page.getByRole('status', { name: 'Block status' });
  await expect(status).toHaveText('1 failed block');
  await page.getByLabel('Custom error renderer').check();
  await expect(page.getByRole('alert')).toContainText('Custom: rows 31-40');
  await page.getByRole('button', { name: 'Heal server' }).click();
  await page.getByRole('button', { name: 'Retry all failed' }).click();
  await expect(status).toHaveText('No failed blocks');
});
