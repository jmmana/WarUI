import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows tri-state and toggles with Space, one event per activation', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F07/');
  const verified = page.getByRole('checkbox', { name: /Verified/ });
  const active = page.getByRole('checkbox', { name: /Active/ });
  await expect(verified).toHaveAttribute('aria-checked', 'mixed');
  await expect(active).toHaveAttribute('aria-checked', 'true');
  await active.focus();
  await active.press('Space');
  await expect(active).toHaveAttribute('aria-checked', 'false');
  await expect(
    page.getByRole('status', { name: 'Toggle result' }),
  ).toContainText('Change events: 1');
});

test('cycles through null when allowed', async ({ page }) => {
  await page.goto('/components/grid/GRID-A07-F07/');
  await page.getByLabel('Allow null in edit cycle', { exact: true }).check();
  const active = page.getByRole('checkbox', { name: /Active/ });
  await expect(active).toHaveAttribute('aria-checked', 'true');
  await active.click();
  await expect(active).toHaveAttribute('aria-checked', 'false');
  await active.click();
  await expect(active).toHaveAttribute('aria-checked', 'mixed');
});

test('uses a custom null label in the grid', async ({ page }) => {
  await page.goto('/components/grid/GRID-A07-F07/');
  await page.getByLabel('Null label', { exact: true }).fill('Unverified');
  await page.getByLabel('Null label', { exact: true }).press('Tab');
  await expect(
    page
      .getByRole('grid', { name: 'Users' })
      .getByRole('gridcell', { name: /Unverified/ })
      .first(),
  ).toBeVisible();
});
