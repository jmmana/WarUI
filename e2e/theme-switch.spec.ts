import { expect, test } from '@playwright/test';

// Theme and density are CSS custom properties: the new look must not need the element to draw again.
test('switching theme and density restyles an element that cannot draw again', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-button.html');
  const button = page.locator('war-button').first();
  await expect(button.locator('button')).toBeVisible();
  await page.evaluate(async () => {
    for (const element of document.querySelectorAll('war-button')) {
      const lit = element as unknown as { updateComplete: Promise<boolean>; performUpdate(): void };
      await lit.updateComplete;
      lit.performUpdate = () => undefined;
    }
  });
  const read = () =>
    button.locator('button').evaluate((node) => ({
      background: getComputedStyle(node).backgroundColor,
      height: node.getBoundingClientRect().height,
    }));
  const before = await read();
  await page.evaluate(() => document.documentElement.setAttribute('data-war-theme', 'dark'));
  await expect.poll(async () => (await read()).background).not.toBe(before.background);
  await page.evaluate(() => document.documentElement.setAttribute('data-war-density', 'comfortable'));
  await expect.poll(async () => (await read()).height).toBeGreaterThan(before.height);
});
