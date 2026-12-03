import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('preserves allowed formatting and falls back to literal text without a sanitizer', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F03/');
  const table = page.getByRole('table', { name: 'Product descriptions' });
  await expect(table.locator('strong')).toHaveCount(2);
  await expect(table.locator('script, iframe, [onclick]')).toHaveCount(0);
  await page.getByLabel('Allow emphasis').uncheck();
  await expect(table.locator('em')).toHaveCount(0);
  await page.getByLabel('Sanitizer').selectOption('none');
  await expect(table.getByRole('cell').first()).toContainText('<strong>');
  await expect(
    page.getByText('WarGrid HTML mode requires a sanitizer.', { exact: false }),
  ).toBeVisible();
});
