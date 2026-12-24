import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('DATA-A07-F01 the example shows selectedKeys as JSON as soon as a row is clicked', async ({ page }) => {
  await page.goto('/components/data-view/DATA-A07-F01/');
  const preview = page.getByRole('region', { name: 'Live example' });
  const panel = preview.locator('output').filter({ hasText: '[' });
  await expect(panel).toHaveText('[]');
  const row = (key: number) => preview.locator(`war-data-view [data-war-row][data-key="${key}"]`);
  await row(2).click();
  await expect(panel).toHaveText('[2]');
  await row(5).click();
  await expect(panel).toHaveText('[5]');
});
