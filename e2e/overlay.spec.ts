import { expect, test } from '@playwright/test';

test('flips near a viewport edge and closes nested overlays in order', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/overlay.html');
  const trigger = page.getByRole('button', { name: 'Open parent' });
  const parent = page.getByRole('region', { name: 'Parent overlay' });
  const childTrigger = page.getByRole('button', { name: 'Open child' });
  const child = page.getByRole('region', { name: 'Child overlay' });

  await trigger.click();
  await expect(parent).toHaveAttribute('data-placement', 'top-start');
  await childTrigger.click();
  await expect(child).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(child).toBeHidden();
  await expect(parent).toBeVisible();
  await expect(childTrigger).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(parent).toBeHidden();
  await expect(trigger).toBeFocused();
});
