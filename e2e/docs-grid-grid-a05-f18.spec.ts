import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Injection-resistance showcase', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F18/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Showcase result' })).toContainText('PASS (5 payloads)');
  await page.getByLabel('Inject into').selectOption('field');
  await expect(page.getByRole('status', { name: 'Showcase result' })).toContainText('PASS');
  await expect(page.getByText('FIELD_UNKNOWN').first()).toBeVisible();
});
