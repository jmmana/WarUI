import { expect, test } from '@playwright/test';

const URL = '/e2e/fixtures/shadow-selection.html';

test('text selected inside a shadow root can be quoted and copied', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#words').click({ clickCount: 3 });
  await expect(page.locator('war-chat-quote').getByRole('button')).toBeVisible();
  const result = await page.locator('war-copy-button').evaluate((button) =>
    (button as HTMLElement & { copy(): Promise<{ ok: boolean; text?: string }> }).copy(),
  );
  expect(result.ok).toBe(true);
  expect(result.text?.trim()).toBe('pick me');
});

test('nothing selected inside the area offers no quote and copies nothing', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#words').click();
  const result = await page.locator('war-copy-button').evaluate((button) =>
    (button as HTMLElement & { copy(): Promise<{ ok: boolean; reason?: string }> }).copy(),
  );
  expect(result).toMatchObject({ ok: false, reason: 'empty' });
  await expect(page.locator('war-chat-quote').getByRole('button')).toHaveCount(0);
});
