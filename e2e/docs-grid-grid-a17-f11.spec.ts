import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('expands a row detail with an accessible toggle', async ({ page }) => {
  await page.goto('/components/grid/GRID-A17-F11/');
  const toggle = page.getByRole('button', { name: 'Expand Order 1' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(
    page.getByRole('region', { name: 'Order 1 details' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Collapse Order 1' }),
  ).toHaveAttribute('aria-expanded', 'true');
});

test('accordion mode keeps one detail open', async ({ page }) => {
  await page.goto('/components/grid/GRID-A17-F11/');
  await page.getByLabel('Single detail expanded (accordion)').check();
  await page.getByRole('button', { name: 'Expand Order 1' }).click();
  await page.getByRole('button', { name: 'Expand Order 2' }).click();
  await expect(
    page.getByRole('region', { name: 'Order 2 details' }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Order 1 details' }),
  ).toHaveCount(0);
});

test('hides the toggle for cancelled orders when disabled', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A17-F11/');
  await expect(
    page.getByRole('button', { name: 'Expand Order 3' }),
  ).toHaveCount(1);
  await page.getByLabel('Disable details for cancelled orders').check();
  await expect(
    page.getByRole('button', { name: 'Expand Order 3' }),
  ).toHaveCount(0);
});
