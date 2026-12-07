import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('never pollutes Object.prototype and reports rejections', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F15/');
  const status = page.getByRole('status', { name: 'Import status' });
  await expect(page.getByRole('grid', { name: 'Imported rows' })).toBeVisible();
  await expect(status).toContainText('dangerous-key');
  await expect(page.getByText('Object.prototype polluted? no')).toBeVisible();
  await page.getByLabel('Dangerous keys').selectOption('rename');
  await expect(status).toContainText('__proto__ to safe___proto__');
  await page.getByLabel('Feed').selectOption('oversized');
  await expect(status).toContainText('too-large');
  await page.getByLabel('Feed').selectOption('nested');
  await expect(status).toContainText('too-deep');
  await expect(page.getByText('Object.prototype polluted? no')).toBeVisible();
});
