import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const activeNode = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (document.querySelector('war-diagram')!.shadowRoot!.activeElement as Element | null)?.getAttribute('data-node-id') ?? null);

test('DIAG-A23-F01 one Tab enters the diagram, one Tab leaves it, no keyboard trap', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html');
  // Wait for the element to upgrade and render before sending keys.
  await expect(page.locator('war-diagram [data-node-id="n0"]')).toBeAttached();
  await page.locator('#before').focus();
  await page.keyboard.press('Tab'); // the toolbar is one stop of its own
  await page.keyboard.press('Tab');
  expect(await activeNode(page)).toBe('n0');
  const stops = await page.evaluate(() => document.querySelector('war-diagram')!.shadowRoot!.querySelectorAll('[data-node-id][tabindex="0"],[data-connector-id][tabindex="0"]').length);
  expect(stops).toBe(1);
  await page.keyboard.press('Tab');
  await expect(page.locator('#after')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  expect(await activeNode(page)).toBe('n0');
  await page.keyboard.press('Shift+Tab'); // toolbar
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#before')).toBeFocused();
});

test('DIAG-A23-F03 arrow keys move focus spatially without scrolling the page', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html');
  await page.locator('#before').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const scroll = await page.evaluate(() => window.scrollY);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => activeNode(page)).toBe('n1');
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => activeNode(page)).toBe('n11');
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => activeNode(page)).toBe('n1');
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await page.keyboard.press('ArrowUp'); // nothing above
  await expect(page.locator('war-diagram .sr-only', { hasText: 'No node above' })).toHaveCount(1);
});

test('DIAG-A23-F06 axe-core reports no violations', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html');
  await page.locator('war-diagram .diagram-node').first().waitFor({ state: 'attached' });
  const results = await new AxeBuilder({ page }).include('war-diagram').analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 2)}`)).toEqual([]);
});
