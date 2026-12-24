/**
 * DATA-A06-F11: rows of unknown height, measured as they are drawn, from the component
 * entry alone, in minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

async function mount(page: Page, app: App): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(() => {
    const view = document.createElement('war-data-view') as any;
    view.style.cssText = 'display:block;width:600px;height:400px;overflow:auto';
    const measured: unknown[] = [];
    view.addEventListener('war-item-measured', (event: CustomEvent) => measured.push(event.detail));
    Object.assign(view, {
      keyField: 'id',
      itemTemplate: (item: { name: string }) => item.name,
      virtualization: { enabled: true, itemSize: 'dynamic', estimatedItemSize: 24 },
      data: Array.from({ length: 5000 }, (_, id) => ({ id, name: 'word '.repeat(5 + ((id * 37) % 60)) })),
    });
    Object.assign(window, { view, measured });
    document.body.append(view);
  });
  await expect.poll(async () => (await read(page)).measured).toBeGreaterThan(3);
}

/** The first row in view and where it is, the heights drawn and the events. */
const read = (page: Page) =>
  page.evaluate(async () => {
    const view = (window as any).view;
    await new Promise((r) => setTimeout(r, 300));
    await view.updateComplete;
    const box = view.getBoundingClientRect();
    const rows = [...view.shadowRoot.querySelectorAll('[data-war-row]')] as HTMLElement[];
    const first = rows.find((row) => row.getBoundingClientRect().bottom > box.top + 1)!;
    const shown = rows.filter((row) => {
      const rect = row.getBoundingClientRect();
      return rect.bottom > box.top && rect.top < box.bottom;
    });
    return {
      key: Number(first.dataset['key']),
      top: first.getBoundingClientRect().top - box.top,
      covered: shown.at(-1)!.getBoundingClientRect().bottom >= box.bottom - 30,
      heights: new Set(shown.map((row) => Math.round(row.offsetHeight))).size,
      height: view.scrollHeight as number,
      measured: (window as any).measured.length as number,
      focused: view.shadowRoot.activeElement?.dataset?.key as string | undefined,
    };
  });

for (const bundler of BUNDLERS) {
  test.describe(`measured heights (${bundler})`, () => {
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

    test('rows are measured unasked and the height grows towards the real one', async ({ page }) => {
      await mount(page, app);
      const start = await read(page);
      expect(start.heights).toBeGreaterThan(1);
      expect(start.height).toBeGreaterThan(5000 * 24);
      for (const top of [3000, 20_000, 60_000]) {
        await page.evaluate((top) => ((window as any).view.scrollTop = top), top);
        const state = await read(page);
        expect(state.covered).toBe(true);
      }
      expect((await read(page)).measured).toBeGreaterThan(start.measured);
    });

    test('a row above the view that grows does not move what is read', async ({ page }) => {
      await mount(page, app);
      await page.evaluate(() => ((window as any).view.scrollTop = 30_000));
      await read(page);
      const before = await read(page);
      await page.locator(`war-data-view [data-war-row][data-key="${before.key}"]`).focus();
      const held = await read(page);
      await page.evaluate((key) => {
        const row = (window as any).view.shadowRoot.querySelector(`[data-war-row][data-key="${key - 2}"]`);
        row.style.paddingBlockEnd = '200px';
      }, held.key);
      const after = await read(page);
      expect(after.key).toBe(held.key);
      expect(Math.abs(after.top - held.top)).toBeLessThanOrEqual(1);
      expect(after.focused).toBe(held.focused);
    });

    test('a new width is measured again and keeps the first row in view', async ({ page }) => {
      await mount(page, app);
      await page.evaluate(() => ((window as any).view.scrollTop = 30_000));
      await read(page);
      const before = await read(page);
      await page.evaluate(() => ((window as any).view.style.width = '300px'));
      await read(page);
      const after = await read(page);
      expect(Math.abs(after.key - before.key)).toBeLessThanOrEqual(1);
      expect(after.covered).toBe(true);
      expect(after.measured).toBeGreaterThan(before.measured);
      await page.evaluate(() => (window as any).view.remeasure());
      expect((await read(page)).measured).toBeGreaterThan(after.measured);
    });

    test('a measure is kept by item and the height nears the real one from a poor estimate', async ({ page }) => {
      await mount(page, app);
      await page.evaluate(() => {
        const view = (window as any).view;
        view.virtualization = { enabled: true, itemSize: 'dynamic', estimatedItemSize: 10 };
        view.data = view.data.slice(0, 200).map((item: any) => ({ ...item }));
        view.itemTemplate = (item: { id: number }) => `Item ${item.id}`;
        const style = document.createElement('style');
        style.textContent = '[data-war-row]{block-size:400px;box-sizing:border-box}';
        view.shadowRoot.append(style);
        view.remeasure();
      });
      await read(page);
      const early = (await read(page)).height;
      for (let top = 0; top < 90_000; top += 1500) {
        await page.evaluate((top) => ((window as any).view.scrollTop = top), top);
        await page.waitForTimeout(80);
      }
      const late = await read(page);
      expect(late.height).toBeGreaterThan(early);
      expect(late.height).toBeGreaterThan(75_000);
      const again = () => page.evaluate(() => (window as any).measured.filter((detail: any) => detail.key === 0).length);
      const before = await again();
      await page.evaluate(() => ((window as any).view.scrollTop = 0));
      await read(page);
      expect(await again()).toBe(before);
    });
  });
}
