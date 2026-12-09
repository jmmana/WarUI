import { expect, test } from '@playwright/test';

test('DIAG-A27-F03 properties set before definition survive upgrade; events cross the shadow boundary', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/e2e/fixtures/war-diagram-late.html');
  await page.waitForFunction(() => (window as any).ready === true);
  const d = page.locator('war-diagram');
  await expect(d.locator('.diagram-node')).toHaveCount(2);
  await expect(d.locator('.diagram-connector')).toHaveCount(1);
  await expect(d.locator('svg[part="surface"]')).toHaveAttribute('aria-label', /Org chart/);
  expect(await page.evaluate(() => (document.getElementById('d') as any).readOnly)).toBe(true);
  expect(await page.evaluate(() => document.getElementById('d')!.shadowRoot!.delegatesFocus)).toBe(true);
  const detail = await page.evaluate(() => new Promise((resolve) => {
    document.addEventListener('war-node-select', (e) => resolve({ detail: (e as CustomEvent).detail.id, composed: e.composed, bubbles: e.bubbles }), { once: true });
    document.getElementById('d')!.shadowRoot!.querySelector<SVGElement>('[data-node-id="b"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }));
  expect(detail).toEqual({ detail: 'b', composed: true, bubbles: true });
  // moved into an iframe: still renders and keeps state
  const moved = await page.evaluate(async () => {
    const el = document.getElementById('d') as any;
    const frame = document.createElement('iframe');
    document.body.append(frame);
    frame.contentDocument!.body.append(frame.contentDocument!.adoptNode(el));
    await el.updateComplete;
    return { nodes: el.model.nodes.length, rendered: el.shadowRoot.querySelectorAll('.diagram-node').length };
  });
  expect(moved).toEqual({ nodes: 2, rendered: 2 });
  expect(errors).toEqual([]);
});
