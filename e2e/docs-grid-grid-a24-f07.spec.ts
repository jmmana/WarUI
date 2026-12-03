import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('parses locale input and rejects invalid text', async ({ page }) => {
  await page.goto('/components/grid/GRID-A24-F07/');
  const input = page.getByLabel('Price');
  const log = page.getByRole('log', { name: 'Parsed values' });
  await input.fill('1 234,5');
  await input.press('Enter');
  await expect(log).toContainText('1234.5');
  await page.getByLabel('Locale').selectOption('de-DE');
  const german = page.getByLabel('Price');
  await german.fill('1.234');
  await german.press('Enter');
  await expect(page.getByRole('log', { name: 'Parsed values' })).toContainText(
    '→ 1234',
  );
  await german.fill('abc');
  await german.press('Enter');
  await expect(german).toHaveAttribute('aria-invalid', 'true');
  await expect(
    page.getByRole('alert').filter({ hasText: 'Enter a valid number' }),
  ).toBeVisible();
});
