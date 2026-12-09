import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('runs the standard scenario and streams one row per iteration', async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.goto('/components/grid/GRID-A28-F01/');
  const status = page.getByRole('status', { name: 'Run status' });
  await expect(status).toHaveText('Idle');
  await page.getByLabel('Iterations').fill('5');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByLabel('Iterations')).toBeDisabled();
  await expect(status).toHaveText(/^Complete: 5 iterations/, {
    timeout: 90000,
  });
  await expect(
    page.getByRole('log', { name: 'Raw log' }).getByRole('listitem'),
  ).toHaveCount(5);
  await expect(page.getByRole('status', { name: 'Run summary' })).toContainText(
    'Median',
  );
  await expect(page.getByLabel('Iterations')).toBeEnabled();
});

test('aborting marks the run incomplete', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/components/grid/GRID-A28-F01/');
  await page.getByLabel('Iterations').fill('50');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await page.getByRole('button', { name: 'Abort', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Run status' })).toHaveText(
    /^Incomplete/,
    { timeout: 60000 },
  );
  await expect(page.getByRole('status', { name: 'Run summary' })).toContainText(
    'excluded from statistics',
  );
});
