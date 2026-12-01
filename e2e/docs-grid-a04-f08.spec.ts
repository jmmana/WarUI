import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('negotiates server and client operations under each policy', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F08/');
  const plan = page.getByRole('table', { name: 'Capability plan' });
  const header = page.getByRole('button', { name: 'Sort by name' });
  await expect(plan.getByRole('row', { name: 'sort server' })).toBeVisible();
  await expect(plan.getByRole('row', { name: 'group disabled' })).toBeVisible();
  await page.getByRole('checkbox', { name: 'sort', exact: true }).uncheck();
  await expect(plan.getByRole('row', { name: 'sort disabled' })).toBeVisible();
  await expect(header).toHaveAttribute('aria-disabled', 'true');
  await page
    .getByLabel('Unsupported operation policy')
    .selectOption('clientOnLoaded');
  await expect(plan.getByRole('row', { name: 'sort client' })).toBeVisible();
  await header.click();
  await expect(page.getByRole('status', { name: 'Result scope' })).toHaveText(
    'Results cover loaded rows only',
  );
  await page.getByLabel('Unsupported operation policy').selectOption('error');
  await header.click();
  await expect(page.getByRole('alert')).toContainText('not supported');
});

test('discovers capabilities asynchronously', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F08/');
  await page
    .getByRole('checkbox', { name: 'Async capability discovery' })
    .check();
  await expect(
    page.getByRole('status', { name: 'Discovery status' }),
  ).toHaveText('Capabilities discovered');
});
