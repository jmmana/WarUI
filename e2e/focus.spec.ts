import { expect, test } from '@playwright/test';

test('moves the roving tab stop and skips disabled items', async ({ page }) => {
  await page.goto('/e2e/fixtures/focus.html');
  const first = page.getByRole('button', { name: 'First' });
  const last = page.getByRole('button', { name: 'Last' });
  await first.focus();
  await expect(first).toHaveAttribute('tabindex', '0');
  await page.keyboard.press('ArrowRight');
  await expect(last).toBeFocused();
  await expect(first).toHaveAttribute('tabindex', '-1');
  await page.keyboard.press('ArrowRight');
  await expect(first).toBeFocused();
});

test('traps Tab and restores focus to the trigger', async ({ page }) => {
  await page.goto('/e2e/fixtures/focus.html');
  const trigger = page.getByRole('button', { name: 'Open trap' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const inside = page.getByRole('button', { name: 'Inside', exact: true });
  const close = page.getByRole('button', { name: 'Close trap' });
  await expect(inside).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(inside).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trigger).toBeFocused();
});
