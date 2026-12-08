import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows environment metadata with provenance and stamps runs', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A28-F02/');
  const list = page.getByRole('group', { name: 'Metadata list' });
  await expect(list).toContainText('Browser name');
  await expect(list).toContainText('WarGrid version');
  await expect(list).toContainText('(detected)');
  await expect(list).toContainText('CPU model');
  await expect(list).toContainText('Unavailable');
  await page.getByLabel('CPU model').fill('Test CPU');
  await page.getByLabel('Machine label').fill('Laptop A');
  await expect(list).not.toContainText('Test CPU');
  await page.getByRole('button', { name: 'Refresh metadata' }).click();
  await expect(list).toContainText('Test CPU (user-entered)');
  await page.getByRole('button', { name: 'Run benchmark' }).click();
  await expect(
    page.getByRole('status', { name: 'Run environment' }),
  ).toContainText('Machine label: Laptop A (user-entered)');
  await expect(
    page.getByRole('grid', { name: 'Environment metadata' }),
  ).toBeVisible();
});
