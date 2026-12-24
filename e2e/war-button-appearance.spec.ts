// Theme, density and direction of the pilot button. Set WAR_SCREENSHOTS=1 to rewrite the pictures.
import { expect, test, type Page } from '@playwright/test';

const views = [
  { name: 'light', attributes: {} },
  { name: 'dark', attributes: { 'data-war-theme': 'dark' } },
  { name: 'high-contrast', attributes: { 'data-war-theme': 'high-contrast' } },
  { name: 'compact', attributes: { 'data-war-density': 'compact' } },
  { name: 'comfortable', attributes: { 'data-war-density': 'comfortable' } },
  { name: 'rtl', attributes: { dir: 'rtl' } },
];

/** Puts the attributes on a fresh page, plus one button with a start icon to see the direction. */
async function open(page: Page, attributes: Record<string, string>) {
  await page.goto('/e2e/fixtures/war-button.html');
  await page.evaluate((values) => {
    for (const [name, value] of Object.entries(values)) document.documentElement.setAttribute(name, value);
    document.body.style.cssText = 'background: var(--war-color-surface); color: var(--war-color-on-surface)';
    const button = document.createElement('war-button');
    button.id = 'icon';
    button.innerHTML = '<span slot="start" aria-hidden="true">→</span>Next step';
    document.querySelector('output')!.before(button);
  }, attributes);
  await expect(page.locator('#icon button')).toBeVisible();
}

const measure = (page: Page) =>
  page.locator('#icon button').evaluate((button) => {
    const icon = document.querySelector('#icon [slot=start]')!.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    return {
      background: getComputedStyle(button).backgroundColor,
      height: box.height,
      iconIsOnTheLeft: icon.left - box.left < box.right - icon.right,
    };
  });

test('theme, density and direction change the button as expected', async ({ page }) => {
  const seen: Record<string, Awaited<ReturnType<typeof measure>>> = {};
  for (const view of views) {
    await open(page, view.attributes);
    seen[view.name] = await measure(page);
    if (process.env.WAR_SCREENSHOTS)
      await page.locator('main').screenshot({ path: `e2e/screenshots/war-button/${view.name}.png` });
  }
  const light = seen.light!;
  expect(seen.dark!.background).not.toBe(light.background);
  expect(seen['high-contrast']!.background).not.toBe(light.background);
  expect(seen.compact!.height).toBeLessThan(light.height);
  expect(seen.comfortable!.height).toBeGreaterThan(light.height);
  expect(light.iconIsOnTheLeft).toBe(true);
  expect(seen.rtl!.iconIsOnTheLeft).toBe(false);
});
