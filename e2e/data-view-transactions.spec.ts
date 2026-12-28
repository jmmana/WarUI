/**
 * DATA-A13-F14: transactions from the component entry alone: the event, focus and
 * selection by id, in minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

async function mount(page: Page, app: App, virtual: boolean): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate((virtual) => {
    const view = document.createElement('war-data-view') as any;
    view.style.cssText = 'display:block;width:600px;height:400px;overflow:auto';
    const applied: unknown[] = [];
    view.addEventListener('war-transaction-applied', (event: CustomEvent) => applied.push(event.detail));
    Object.assign(view, {
      keyField: 'id',
      itemTemplate: (item: { name: string }) => item.name,
      selectionMode: 'multiple',
      a11y: {},
      ...(virtual ? { virtualization: { enabled: true, itemHeight: 40 } } : {}),
      data: Array.from({ length: virtual ? 5000 : 100 }, (_, id) => ({ id: `p-${id}`, name: `R ${id}` })),
    });
    Object.assign(window, { view, applied });
    document.body.append(view);
    const style = document.createElement('style');
    style.textContent = '[data-war-row]{block-size:40px;box-sizing:border-box;overflow:hidden}';
    view.shadowRoot.append(style);
  }, virtual);
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible();
  await page.waitForTimeout(500);
}

const read = (page: Page) =>
  page.evaluate(async () => {
    const view = (window as any).view;
    await view.updateComplete;
    await new Promise((r) => setTimeout(r, 300));
    const active = view.shadowRoot.activeElement as HTMLElement | null;
    const box = view.getBoundingClientRect();
    return {
      focused: active?.dataset['key'],
      top: active ? Math.round(active.getBoundingClientRect().top - box.top) : undefined,
      selected: [...view.shadowRoot.querySelectorAll('[data-war-row][aria-selected="true"]')].map((row: any) => row.dataset.key),
      applied: (window as any).applied as unknown[],
      rows: view.shadowRoot.querySelector('[data-war-container]').getAttribute('aria-rowcount') as string,
      said: [...view.shadowRoot.querySelectorAll('[aria-live]')].map((el: any) => el.textContent.trim()).join(' | '),
    };
  });

const apply = (page: Page, transaction: string) =>
  page.evaluate((code) => (window as any).view.applyTransaction(new Function(`return ${code}`)()), transaction);

for (const bundler of BUNDLERS)
  for (const virtual of [false, true])
    test.describe(`transactions (${bundler}, ${virtual ? 'virtual' : 'plain'})`, () => {
      let app: App;
      const errors: string[] = [];
      test.beforeAll(async () => {
        app = await loadApp(bundler, 'virtual-engine');
      });
      test.beforeEach(({ page }) => {
        errors.length = 0;
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      });
      test.afterEach(() => expect(errors).toEqual([]));

      test('reports the counts, keeps focus and selection by id, moves focus on removal', async ({ page }) => {
        await mount(page, app, virtual);
        await page.evaluate(async () => {
          const view = (window as any).view;
          view.scrollTop = 40 * 40;
          await new Promise((r) => setTimeout(r, 300));
          const row = view.shadowRoot.querySelector('[data-war-row][data-key="p-45"]');
          row.focus({ preventScroll: true });
          view.toggleSelection?.('p-45') ?? view.select?.('p-45');
        });
        const before = await read(page);
        expect(before.focused).toBe('p-45');
        const counts = await apply(page, `{ add: Array.from({ length: 3 }, (_, i) => ({ id: 'n-' + i, name: 'new' })), update: [{ id: 'p-45', name: 'changed' }, { id: 'none' }] }`);
        // Without virtualization the first call loads the code: the event has the counts.
        const added = await read(page);
        expect(added.applied).toEqual([{ added: 3, updated: 1, removed: 0 }]);
        if (virtual) expect(counts).toEqual(added.applied[0]);
        expect(added.focused).toBe('p-45');
        expect(added.rows).toBe(String((virtual ? 5000 : 100) + 3));
        await apply(page, `{ remove: ['p-45'] }`);
        const removed = await read(page);
        expect(removed.focused).toBe('p-46');
        expect(removed.said).toContain('Item removed');
        expect(added.selected).toEqual(before.selected);
        // A full replacement with rows above: the focused row keeps its place on screen.
        await page.evaluate(() => {
          const view = (window as any).view;
          view.data = [...Array.from({ length: 100 }, (_, i) => ({ id: `top-${i}`, name: 'above' })), ...view.data];
        });
        const replaced = await read(page);
        expect(replaced.focused).toBe('p-46');
        expect(replaced.top).toBe(removed.top);
      });

      test('keeps the focused row in place when as many rows come as go', async ({ page }) => {
        await mount(page, app, virtual);
        await page.evaluate(async () => {
          const view = (window as any).view;
          view.scrollTop = 40 * 60;
          await new Promise((r) => setTimeout(r, 300));
          view.shadowRoot.querySelector('[data-war-row][data-key="p-65"]').focus({ preventScroll: true });
        });
        const before = await read(page);
        expect(before.focused).toBe('p-65');
        // As many rows leave above the focused one as arrive at the end.
        await apply(page, `{ remove: Array.from({ length: 10 }, (_, i) => 'p-' + i), add: Array.from({ length: 10 }, (_, i) => ({ id: 't-' + i, name: 'new' })) }`);
        const transacted = await read(page);
        expect(transacted.focused).toBe('p-65');
        expect(transacted.rows).toBe(before.rows);
        expect(transacted.top).toBe(before.top);
        // A live feed in one full replacement: 30 rows arrive above and 30 leave below.
        await page.evaluate(() => {
          const view = (window as any).view;
          const feed = Array.from({ length: 30 }, (_, i) => ({ id: `eq-${i}`, name: 'above' }));
          view.data = [...feed, ...view.data.slice(0, -30)];
        });
        const fed = await read(page);
        expect(fed.focused).toBe('p-65');
        expect(fed.rows).toBe(before.rows);
        expect(fed.top).toBe(before.top);
      });

      test('focusItem brings a row far away into view', async ({ page }) => {
        await mount(page, app, virtual);
        const far = virtual ? 'p-2500' : 'p-90';
        await page.evaluate((id) => (window as any).view.focusItem(id), far);
        await expect.poll(async () => (await read(page)).focused).toBe(far);
        await expect.poll(async () => (await read(page)).top).toBeLessThan(400);
        expect((await read(page)).top).toBeGreaterThanOrEqual(0);
      });
    });
