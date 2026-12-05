import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('never pollutes Object.prototype and reports rejections', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F15/');
  await expect(page.getByRole('status')).toContainText('dangerous-key');
  await expect(page.getByText('Object.prototype polluted? no')).toBeVisible();
  await page.getByLabel('Dangerous keys').selectOption('rename');
  await expect(page.getByRole('status')).toContainText(
    '__proto__ to safe___proto__',
  );
  await page.getByLabel('Feed').selectOption('oversized');
  await expect(page.getByRole('status')).toContainText('too-large');
  await page.getByLabel('Feed').selectOption('nested');
  await expect(page.getByRole('status')).toContainText('too-deep');
  await expect(page.getByText('Object.prototype polluted? no')).toBeVisible();
});
