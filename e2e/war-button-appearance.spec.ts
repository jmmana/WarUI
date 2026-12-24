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

/** Loads the fixture once and adds one button with a start icon, to see the direction. */
async function open(page: Page) {
  await page.goto('/e2e/fixtures/war-button.html');
  await page.evaluate(() => {
    document.body.style.cssText = 'background: var(--war-color-surface); color: var(--war-color-on-surface)';
    const button = document.createElement('war-button');
    button.id = 'icon';
    button.innerHTML = '<span slot="start" aria-hidden="true">→</span>Next step';
    document.querySelector('output')!.before(button);
  });
  await expect(page.locator('#icon button')).toBeVisible();
}

/** Puts exactly these attributes of a view on the root element. */
const apply = (page: Page, attributes: Record<string, string>) =>
  page.evaluate((values) => {
    const root = document.documentElement;
    for (const name of ['data-war-theme', 'data-war-density', 'dir']) root.removeAttribute(name);
    for (const [name, value] of Object.entries(values)) root.setAttribute(name, value);
  }, attributes);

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
  // The first load of the dev server is slow on a busy machine.
  test.setTimeout(120_000);
  await open(page);
  const seen: Record<string, Awaited<ReturnType<typeof measure>>> = {};
  for (const view of views) {
    await apply(page, view.attributes);
    // Colours move with a transition: wait for it to end before reading them.
    await page.waitForTimeout(400);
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
