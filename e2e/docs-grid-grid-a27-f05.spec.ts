import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Keyboard command palette (non-AI)', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F05/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Open palette' }).click();
  const input = page.getByRole('combobox', { name: 'Search commands' });
  await expect(input).toBeFocused();
  await input.fill('broken');
  await input.press('Enter');
  await expect(
    page.getByRole('status', { name: 'Last palette command' }),
  ).toHaveText('Broken sample command: rejected');
  await input.fill('sort by');
  await input.press('Enter');
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).toHaveAttribute('aria-sort', 'descending');
  await expect(
    page.getByRole('dialog', { name: 'Command palette' }),
  ).toBeHidden();
});
