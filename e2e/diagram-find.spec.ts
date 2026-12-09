import { expect, test } from '@playwright/test';

test('DIAG-A17 find bar: shortcut, matches, stepping, Escape returns focus', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/e2e/fixtures/war-diagram.html');
  const surface = page.locator('war-diagram svg[part="surface"]');
  await surface.focus();
  await page.keyboard.press('Control+f');
  const input = page.locator('war-diagram .find-input');
  await expect(input).toBeFocused();
  await expect(page.locator('war-diagram .find-bar')).toHaveAttribute('role', 'search');
  await input.fill('invoice');
  await expect(page.locator('war-diagram .find-count')).toHaveText('1 of 10');
  expect(await page.locator('war-diagram .find-ring').count()).toBe(10);
  await page.keyboard.press('Enter');
  await expect(page.locator('war-diagram .find-count')).toHaveText('2 of 10');
  await page.keyboard.press('Shift+Enter');
  await expect(page.locator('war-diagram .find-count')).toHaveText('1 of 10');
  // active match fully inside the surface with a 24px margin
  const ok = await page.evaluate(() => {
    const d = (window as any).diagram;
    const id = d.findIds[d.findIndex];
    const n = d.model.getNode(id);
    const v = d.viewport;
    return n.x * v.zoom + v.x >= 23 && n.y * v.zoom + v.y >= 23 &&
      (n.x + n.width) * v.zoom + v.x <= v.width - 23 && (n.y + n.height) * v.zoom + v.y <= v.height - 23;
  });
  expect(ok).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('war-diagram .find-bar')).toHaveCount(0);
  await expect(page.locator('war-diagram .diagram-node.find-match').first()).toBeFocused();
  expect(errors).toEqual([]);
});

test('DIAG-A17 Ctrl+F outside the diagram leaves the browser alone', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html');
  await page.locator('#before').focus();
  await page.keyboard.press('Control+f');
  await expect(page.locator('war-diagram .find-bar')).toHaveCount(0);
});
