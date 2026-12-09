import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Saved view switcher UI', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F19/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  const trigger = page.getByRole('button', { name: /Views:/ });
  await expect(trigger).toBeVisible();
  await trigger.press('ArrowDown');
  await expect(page.getByRole('menuitemradio', { name: 'By age' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitemradio', { name: 'By name' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trigger).toContainText('By name');
  await page.getByRole('columnheader', { name: /Age/ }).first().click();
  await expect(trigger).toContainText('(modified)');
});
