import { expect, test, type Page } from '@playwright/test';

const bg = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.querySelector('war-diagram')!.shadowRoot!.querySelector('svg[part="surface"]')!).backgroundColor);
const token = (page: Page, name: string) =>
  page.evaluate((n) => {
    const d = document.querySelector('war-diagram') as HTMLElement & { getToken(n: string): string };
    return { api: d.getToken(n), css: getComputedStyle(d).getPropertyValue(`--war-diagram-${n}`).trim() };
  }, name);

test('DIAG-A25-F01 getToken matches the computed custom property and no token is empty', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html');
  await page.locator('war-diagram .diagram-node').first().waitFor({ state: 'attached' });
  const t = await token(page, 'node-bg');
  expect(t.api).toBe(t.css);
  expect(t.api).not.toBe('');
  const empty = await page.evaluate(() => {
    const d = document.querySelector('war-diagram') as HTMLElement;
    const css = getComputedStyle(d);
    const names = [...(d.constructor as unknown as { styles: { cssText?: string }[] }).styles.flat(Infinity as 1).map((s) => s.cssText ?? '').join('').matchAll(/--war-diagram-([a-z-]+):/g)].map((m) => m[1]!);
    return [...new Set(names)].filter((n) => css.getPropertyValue(`--war-diagram-${n}`).trim() === '');
  });
  expect(empty).toEqual([]);
});

test('DIAG-A25-F02 light/dark switching recolours the canvas and keeps zoom and selection', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html');
  await page.locator('war-diagram .diagram-node').first().waitFor({ state: 'attached' });
  await page.evaluate(() => { const d = (window as any).diagram; d.selectedIds = ['n1']; d.zoomAt(1.5, 50, 50); d.theme = 'light'; });
  await page.waitForTimeout(100);
  const light = await bg(page);
  const before = await page.evaluate(() => JSON.stringify({ v: (window as any).diagram.viewport, s: (window as any).diagram.selectedIds }));
  await page.evaluate(() => { (window as any).diagram.setTheme('dark'); });
  await expect(page.locator('war-diagram')).toHaveAttribute('data-war-theme', 'dark');
  await page.waitForTimeout(100);
  const dark = await bg(page);
  expect(dark).not.toBe(light);
  expect(await page.evaluate(() => JSON.stringify({ v: (window as any).diagram.viewport, s: (window as any).diagram.selectedIds }))).toBe(before);
});

test('DIAG-A25 the Tailwind bridge themes the diagram in light and dark', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html?bridge');
  await page.locator('war-diagram .diagram-node').first().waitFor({ state: 'attached' });
  const light = await token(page, 'color-surface');
  const accentLight = await token(page, 'color-primary');
  expect(accentLight.api).toBe('#7c3aed');
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  const dark = await token(page, 'color-surface');
  expect(light.api).toBe('#ffffff');
  expect(dark.api).toBe('#020617');
  expect((await token(page, 'color-primary')).api).toBe('#c4b5fd');
  expect(await bg(page)).toBe('rgb(2, 6, 23)');
});
