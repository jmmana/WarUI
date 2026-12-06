import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('sizes a grid created in a hidden tab when it is revealed', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F15/');
  const status = page.getByRole('status', { name: 'Layout status' });
  await expect(status).toContainText('Columns collapsed');
  await page.getByRole('tab', { name: 'Grid' }).click();
  await expect(status).toContainText('Columns sized');
  await expect(status).toContainText('layoutready fired 1 time');
});

test('stays collapsed without auto re-measure until refreshLayout', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F15/');
  await page.getByLabel('Re-measure automatically').uncheck();
  const status = page.getByRole('status', { name: 'Layout status' });
  await page.getByRole('tab', { name: 'Grid' }).click();
  await expect(status).toContainText('Columns collapsed');
  await page.getByRole('button', { name: 'Refresh layout' }).click();
  await expect(status).toContainText('Columns sized');
});
