import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows escaped truncated errors and an expandable debug region', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F18/');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('<html><body><script>');
  await expect(page.locator('script', { hasText: 'alert(1)' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Details' })).toBeHidden();
  await page.getByLabel('debugMode').check();
  const details = page.getByRole('button', { name: 'Details' });
  await expect(details).toHaveAttribute('aria-expanded', 'false');
  await details.click();
  await expect(details).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('pre[id^="war-grid-error-detail"]')).toContainText(
    'message length',
  );
  await page.getByLabel('Failure type').selectOption('huge');
  await expect(alert).toContainText('…');
});
