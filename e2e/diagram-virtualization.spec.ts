import { expect, test } from '@playwright/test';

test('DIAG-A21-F07 200 tables and 3,000 columns stay responsive while panning', async ({ page }) => {
  await page.goto('/e2e/fixtures/war-diagram.html?schema');
  const d = page.locator('war-diagram');
  await expect(d.locator('.diagram-node').first()).toBeAttached();
  const total = await page.evaluate(() => (window as any).diagram.model.nodes.length);
  expect(total).toBe(200);
  const result = await page.evaluate(async () => {
    const el = (window as any).diagram;
    const frames: number[] = [];
    for (let i = 0; i < 40; i += 1) {
      const t = performance.now();
      el.setViewport({ ...el.viewport, x: -i * 120, y: -i * 50, zoom: 1 });
      await el.updateComplete;
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      frames.push(performance.now() - t);
    }
    frames.sort((a, b) => a - b);
    return { p95: frames[Math.floor(frames.length * 0.95)], rendered: el.shadowRoot.querySelectorAll('.diagram-node').length };
  });
  expect(result.rendered).toBeLessThan(40);
  // Wall-clock frames on the shared CI runners are several times slower (software-rendered
  // WebKit measured 190-280 ms there against 25 ms on a laptop), so the budget is wider in CI;
  // the rendered-node count above is what proves the virtualization.
  expect(result.p95).toBeLessThan(process.env.CI ? 500 : 100);
});
