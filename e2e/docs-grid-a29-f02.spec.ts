import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders literal text in headers, accessible tooltips, groups, and overlays', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F02/');
  await page.getByLabel('Example text').selectOption('1');
  const table = page.getByRole('table', { name: 'Safe grid surfaces' });
  const header = table.getByRole('columnheader');
  await expect(header).toHaveText('<img src="invalid">');
  await page.getByLabel('Text surface').selectOption('Header tooltip');
  await header.focus();
  await expect(header).toHaveAccessibleDescription('<img src="invalid">');
  await expect(page.getByRole('tooltip')).toHaveText('<img src="invalid">');
  await page.getByLabel('Text surface').selectOption('Cell tooltip');
  const cell = table.getByRole('cell');
  await cell.focus();
  await expect(cell).toHaveAccessibleDescription('<img src="invalid">');
  await page.getByLabel('Text surface').selectOption('Group row');
  await expect(
    page.getByRole('cell', { name: '<img src="invalid">' }),
  ).toBeVisible();
  await page.getByLabel('Text surface').selectOption('No rows overlay');
  await expect(
    page.getByRole('status').filter({ hasText: '<img src="invalid">' }),
  ).toBeVisible();
  await expect(page.locator('table img, [role="status"] img')).toHaveCount(0);
});
