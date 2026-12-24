/**
 * DATA-A06-F16: pages asked for ahead of the scroll and a larger overscan on that side,
 * from the component entry alone, in minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

async function mount(page: Page, app: App, strategy: string, prefetch = { pages: 2, maxConcurrent: 2 }): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(([strategy, prefetch]) => {
    const view = document.createElement('war-data-view') as any;
    view.style.cssText = 'display:block;width:600px;height:400px;overflow:auto';
    const asked: number[] = [];
    const aborted: number[] = [];
    const prefetched: unknown[] = [];
    view.addEventListener('war-prefetch', (event: CustomEvent) => prefetched.push(event.detail));
    Object.assign(view, {
      keyField: 'id',
      itemTemplate: (item: { id: number }) => `Item ${item.id}`,
      virtualization: { enabled: true, itemHeight: 40, overscan: 6, overscanStrategy: strategy },
      paging: {
        pageSize: 100,
        prefetch,
        load: ({ page }: { page: number }, signal: AbortSignal) => {
          asked.push(page);
          signal.addEventListener('abort', () => aborted.push(page));
          return new Promise((resolve) =>
            setTimeout(
              () => resolve({ total: 5000, items: Array.from({ length: 100 }, (_, i) => ({ id: (page - 1) * 100 + i })) }),
              page === 1 || page === 10 ? 0 : 1500,
            ),
          );
        },
      },
    });
    Object.assign(window, { view, asked, aborted, prefetched });
    document.body.append(view);
    const style = document.createElement('style');
    style.textContent = '[data-war-row]{block-size:40px;box-sizing:border-box;overflow:hidden}';
    view.shadowRoot.append(style);
  }, [strategy, prefetch] as const);
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible();
  await page.waitForTimeout(300);
}

const scroll = async (page: Page, top: number) => {
  await page.evaluate((top) => ((window as any).view.scrollTop = top), top);
  await page.waitForTimeout(300);
};

const read = (page: Page) =>
  page.evaluate(() => {
    const view = (window as any).view;
    const box = view.getBoundingClientRect();
    const rows = [...view.shadowRoot.querySelectorAll('[data-war-row]')] as HTMLElement[];
    return {
      above: rows.filter((row) => row.getBoundingClientRect().bottom <= box.top).length,
      below: rows.filter((row) => row.getBoundingClientRect().top >= box.bottom).length,
      asked: (window as any).asked as number[],
      aborted: (window as any).aborted as number[],
      prefetched: (window as any).prefetched as { pages: number[]; direction: number }[],
    };
  });

for (const bundler of BUNDLERS) {
  test.describe(`prefetch and overscan (${bundler})`, () => {
    let app: App;
    const errors: string[] = [];
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'paging');
    });
    test.beforeEach(({ page }) => {
      errors.length = 0;
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    });
    test.afterEach(() => expect(errors).toEqual([]));

    test('scrolling asks for the pages ahead, and a turn back drops them', async ({ page }) => {
      await mount(page, app, 'directional');
      expect((await read(page)).asked).toEqual([1]);
      await scroll(page, 400);
      let state = await read(page);
      expect(state.asked).toEqual([1, 2, 3]);
      expect(state.prefetched.at(-1)).toEqual({ pages: [2, 3], direction: 1 });
      await scroll(page, 200);
      state = await read(page);
      expect(state.aborted).toEqual([2, 3]);
    });

    for (const [strategy, down, up] of [
      ['directional', [3, 12], [12, 3]],
      ['fixed', [6, 6], [6, 6]],
    ] as const)
      test(`${strategy} overscan`, async ({ page }) => {
        await mount(page, app, strategy);
        await scroll(page, 1000);
        await scroll(page, 2000);
        let state = await read(page);
        expect(Math.abs(state.above - down[0])).toBeLessThanOrEqual(1);
        expect(Math.abs(state.below - down[1])).toBeLessThanOrEqual(1);
        await scroll(page, 1600);
        state = await read(page);
        expect(Math.abs(state.above - up[0])).toBeLessThanOrEqual(1);
        expect(Math.abs(state.below - up[1])).toBeLessThanOrEqual(1);
      });

    test('never more requests at once than maxConcurrent', async ({ page }) => {
      await mount(page, app, 'fixed', { pages: 3, maxConcurrent: 1 });
      await scroll(page, 400);
      expect((await read(page)).asked).toEqual([1, 2]);
      await scroll(page, 600);
      expect((await read(page)).asked).toEqual([1, 2]);
      // The page that was on its way has arrived: the next one ahead may go.
      await page.waitForTimeout(1500);
      await scroll(page, 800);
      expect((await read(page)).asked).toEqual([1, 2, 3]);
    });
  });
}
