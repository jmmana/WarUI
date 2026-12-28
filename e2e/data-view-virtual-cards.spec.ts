/**
 * DATA-A06-F08: a virtual card grid from the component entry alone, in minified
 * esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

const COUNT = 120_000;

async function mount(page: Page, app: App): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate((count) => {
    const view = document.createElement('war-data-view') as any;
    view.style.cssText = 'display:block;width:960px;height:500px;overflow:auto';
    const layouts: unknown[] = [];
    view.addEventListener('war-layout-change', (event: CustomEvent) =>
      layouts.push(event.detail),
    );
    Object.assign(view, {
      keyField: 'id',
      layout: 'grid',
      responsiveMode: 'container',
      minItemWidth: 180,
      gap: '12px',
      a11y: {},
      virtualization: { enabled: true, itemHeight: 100 },
      data: Array.from({ length: count }, (_, id) => ({ id, name: `R ${id}` })),
    });
    Object.assign(window, { view, layouts });
    document.body.append(view);
    const style = document.createElement('style');
    style.textContent =
      '[data-war-row]{height:100px;box-sizing:border-box;overflow:hidden}';
    view.shadowRoot.append(style);
  }, COUNT);
  await expect.poll(async () => (await read(page)).columns).toBe(5);
}

/** What is drawn: the columns, the rows, and the first card in view. */
const read = (page: Page) =>
  page.evaluate(async () => {
    const view = (window as any).view;
    await view.updateComplete;
    await new Promise((r) => setTimeout(r, 200));
    const rows = [
      ...view.shadowRoot.querySelectorAll('[data-war-row]'),
    ] as HTMLElement[];
    const tops = rows.map((row) => Math.round(row.getBoundingClientRect().top));
    const box = view.getBoundingClientRect();
    const first = rows.find(
      (row) => row.getBoundingClientRect().bottom > box.top + 1,
    );
    return {
      columns: tops.filter((top) => top === tops[0]).length,
      drawn: rows.length,
      first: Number(first?.dataset['key']),
      height: view.scrollHeight as number,
      shown: rows.filter((row) => {
        const rect = row.getBoundingClientRect();
        return rect.bottom > box.top && rect.top < box.bottom;
      }).length,
      layouts: (window as any).layouts as { columns: number; rowHeight: number }[],
    };
  });

const scroll = (page: Page, top: number) =>
  page.evaluate((top) => ((window as any).view.scrollTop = top), top);

const resize = (page: Page, width: number) =>
  page.evaluate(
    (width) => ((window as any).view.style.width = `${width}px`),
    width,
  );

for (const bundler of BUNDLERS) {
  test.describe(`virtual grid (${bundler})`, () => {
    // Many key presses over 120,000 cards: a busy machine needs more than the default.
    test.describe.configure({ timeout: 120_000 });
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

    test('only the lines in view are drawn, over the height of them all', async ({
      page,
    }) => {
      await mount(page, app);
      await scroll(page, 112 * 10_000);
      await expect.poll(async () => (await read(page)).first).toBe(50_000);
      const state = await read(page);
      expect(state.drawn).toBeLessThanOrEqual(60);
      expect(state.shown).toBeGreaterThanOrEqual(20);
      expect(state.height).toBeGreaterThan((COUNT / 5) * 112 - 200);
      expect(state.height).toBeLessThan((COUNT / 5) * 112 + 400);
      expect(state.layouts.at(-1)).toMatchObject({ columns: 5, rowHeight: 112 });
      await scroll(page, state.height);
      await expect(
        page.locator(`war-data-view [data-war-row][data-key="${COUNT - 1}"]`),
      ).toBeVisible();
    });

    test('a new width changes the columns and keeps the first card in view', async ({
      page,
    }) => {
      await mount(page, app);
      await scroll(page, 112 * 1000);
      await expect.poll(async () => (await read(page)).first).toBe(5000);
      for (const [width, columns] of [
        [400, 2],
        [150, 1],
        [960, 5],
      ] as const) {
        await resize(page, width);
        await expect.poll(async () => (await read(page)).columns).toBe(columns);
        const state = await read(page);
        expect(state.first).toBeLessThanOrEqual(5000);
        expect(state.first).toBeGreaterThan(5000 - columns);
        expect(state.layouts.at(-1)!.columns).toBe(columns);
      }
    });

    test('arrows move across the cards, and a far card keeps the lines whole', async ({
      page,
    }) => {
      await mount(page, app);
      await page.locator('war-data-view [data-war-row][data-key="1"]').focus();
      const focused = () =>
        page.evaluate(() =>
          Number(
            (window as any).view.shadowRoot.activeElement?.closest(
              '[data-war-row]',
            )?.dataset.key,
          ),
        );
      for (const [key, at] of [
        ['ArrowRight', 2],
        ['ArrowDown', 7],
        ['ArrowLeft', 6],
        ['ArrowUp', 1],
        ['ArrowDown', 6],
        ['ArrowDown', 11],
        ['ArrowDown', 16],
        ['ArrowDown', 21],
        ['ArrowDown', 26],
        ['ArrowDown', 31],
      ] as const) {
        await page.keyboard.press(key);
        await expect.poll(focused).toBe(at);
      }
      await scroll(page, 112 * 1000);
      await expect.poll(async () => (await read(page)).first).toBe(5000);
      expect(await focused()).toBe(31);
      expect((await read(page)).columns).toBe(5);
      await scroll(page, 0);
      await expect.poll(async () => (await read(page)).first).toBe(0);
      expect(await focused()).toBe(31);
    });

    test('Home, End and the page keys move over the whole grid', async ({
      page,
    }) => {
      await mount(page, app);
      await page.locator('war-data-view [data-war-row][data-key="7"]').focus();
      for (const [key, at] of [
        ['End', 9],
        ['Home', 5],
        ['PageDown', 30],
        ['PageUp', 5],
        ['Control+End', COUNT - 1],
        ['Home', COUNT - 5],
        ['PageUp', COUNT - 30],
        ['Control+Home', 0],
      ] as const) {
        await page.keyboard.press(key);
        await expect
          .poll(() =>
            page.evaluate(() =>
              Number(
                (window as any).view.shadowRoot.activeElement?.closest(
                  '[data-war-row]',
                )?.dataset.key,
              ),
            ),
          )
          .toBe(at);
      }
    });

    test('the grid counts lines and columns, as its cards do', async ({
      page,
    }) => {
      await mount(page, app);
      const counts = () =>
        page.evaluate(() => {
          const root = (window as any).view.shadowRoot;
          const grid = root.querySelector('[data-war-container]');
          const card = root.querySelector('[data-war-row][data-key="11"]');
          return [
            grid.getAttribute('aria-rowcount'),
            grid.getAttribute('aria-colcount'),
            card?.getAttribute('aria-rowindex'),
            card?.getAttribute('aria-colindex'),
          ];
        });
      await expect.poll(counts).toEqual([`${COUNT / 5}`, '5', '3', '2']);
      await resize(page, 400);
      await expect.poll(counts).toEqual([`${COUNT / 2}`, '2', '6', '2']);
    });

    test('with a classic scrollbar the columns settle at every width', async ({
      page,
    }) => {
      await mount(page, app);
      await page.addStyleTag({
        content: 'war-data-view::-webkit-scrollbar{width:16px}',
      });
      await scroll(page, 112 * 1000);
      for (const width of [949, 948, 947, 946, 948, 940, 964, 200, 196]) {
        await resize(page, width);
        const before = (await read(page)).layouts.length;
        await page.waitForTimeout(400);
        const state = await read(page);
        expect(state.layouts.length, `width ${width}`).toBe(before);
        expect(state.columns, `width ${width}`).toBe(
          Math.max(1, Math.floor((width + 12) / 192)),
        );
      }
    });

    test('the columns are what the width holds, one at the least, or the number given', async ({ page }) => {
      await mount(page, app);
      for (const width of [150, 179, 371, 372, 600, 960, 1500]) {
        await resize(page, width);
        const columns = Math.max(1, Math.floor((width + 12) / (180 + 12)));
        await expect.poll(async () => (await read(page)).columns).toBe(columns);
      }
      await page.evaluate(() => {
        const view = (window as any).view;
        view.responsiveMode = 'none';
        view.gridColumns = 4;
      });
      await expect.poll(async () => (await read(page)).columns).toBe(4);
    });
  });
}
