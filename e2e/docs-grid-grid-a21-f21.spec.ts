import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Privacy controls and sensitive value redaction', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F21/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Payload scan' })).toHaveText('Secret absent');
  await page.getByRole('combobox', { name: 'Redaction' }).selectOption('placeholder');
  await expect(page.getByText('[redacted]').first()).toBeVisible();
  await page.getByRole('combobox', { name: 'Destination' }).selectOption('local');
  await expect(page.getByRole('status', { name: 'Payload scan' })).toHaveText('Contains secret');
});
