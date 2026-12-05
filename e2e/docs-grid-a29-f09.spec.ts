import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('creates images only for allowed sources', async ({ page }) => {
  await page.goto('/components/grid/GRID-A29-F09/');
  const table = page.getByRole('table', { name: 'Avatars' });
  await expect(table.locator('img')).toHaveCount(1);
  await expect(table.locator('img[alt="Ada (approved CDN)"]')).toHaveAttribute(
    'referrerpolicy',
    'no-referrer',
  );
  await expect(page.getByRole('status')).toContainText('1 of 5 images created');
  await expect(
    page.getByRole('list', { name: 'Image element log' }),
  ).toContainText('Linus (SVG data URI) · blocked · data-uri-disabled');
  await page.getByLabel('Allow raster data URIs').check();
  await expect(
    page.getByRole('list', { name: 'Image element log' }),
  ).toContainText('Linus (SVG data URI) · blocked · data-uri-type');
  await expect(table.locator('img')).toHaveCount(2);
  await page.getByLabel('Block remote images until consent').check();
  await expect(table.locator('img')).toHaveCount(1);
  await page.getByLabel('Consent granted').check();
  await expect(table.locator('img')).toHaveCount(2);
});
