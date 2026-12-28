/**
 * DATA-A06-F09: a wide virtual table from the component entry alone, in minified
 * esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

const COLUMNS = 500;

async function mount(page: Page, app: App, rtl = false): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(
    ([columns, rtl]) => {
      const view = document.createElement('war-data-view') as any;
      view.style.cssText = 'display:block;width:800px;height:400px;overflow:auto';
      if (rtl) view.setAttribute('dir', 'rtl');
      const ranges: unknown[] = [];
      view.addEventListener('war-visible-column-range-change', (event: CustomEvent) =>
        ranges.push(event.detail),
      );
      const names = Array.from({ length: columns as number }, (_, i) => `c${i}`);
      Object.assign(view, {
        keyField: 'id',
        layout: 'table',
        showRowHeader: true,
        rowColumns: names.map((field, i) => ({
          field,
          width: i % 2 ? '140px' : '100px',
          ...(i === 0 ? { pinned: true } : {}),
        })),
        virtualization: { enabled: true, itemHeight: 40, columns: true },
        data: Array.from({ length: 100_000 }, (_, id) =>
          Object.fromEntries([['id', id], ...names.map((n) => [n, `${n}:${id}`])]),
        ),
      });
      Object.assign(window, { view, ranges });
      document.body.append(view);
      const style = document.createElement('style');
      style.textContent =
        '[role="row"]>*{block-size:40px;box-sizing:border-box;overflow:hidden;white-space:nowrap}';
      view.shadowRoot.append(style);
    },
    [COLUMNS, rtl] as const,
  );
  // Fifty million values take a while to build on a loaded machine.
  await expect
    .poll(async () => (await read(page)).cells, { timeout: 30_000 })
    .toBeLessThanOrEqual(14);
}

/** What is drawn: the rows, the cells of one, and how far the header is from the body. */
const read = (page: Page) =>
  page.evaluate(async () => {
    const view = (window as any).view;
    await view.updateComplete;
    await new Promise((r) => setTimeout(r, 200));
    const root = view.shadowRoot as ShadowRoot;
    const rows = [...root.querySelectorAll<HTMLElement>('[data-war-row]')];
    const heads = [...root.querySelectorAll<HTMLElement>('[role="columnheader"]')];
    const cells = [...(rows[1]?.querySelectorAll<HTMLElement>('[role="gridcell"]') ?? [])];
    const box = view.getBoundingClientRect();
    return {
      rows: rows.length,
      cells: cells.length,
      indexes: cells.map((cell) => Number(cell.getAttribute('aria-colindex'))),
      drift: Math.max(
        0,
        ...cells.map((cell, i) => Math.abs(cell.getBoundingClientRect().left - heads[i]!.getBoundingClientRect().left)),
      ),
      pinned: Math.round(cells[0] ? cells[0].getBoundingClientRect().left - box.left : -1),
      pinnedEnd: Math.round(cells[0] ? box.right - cells[0].getBoundingClientRect().right : -1),
      covered: cells.slice(1).some((cell) => cell.getBoundingClientRect().left <= box.left + 400 && cell.getBoundingClientRect().right >= box.left + 400),
      count: root.querySelector('[data-war-container]')!.getAttribute('aria-colcount'),
      last: cells.at(-1)?.textContent?.trim(),
      ranges: (window as any).ranges as { start: number; end: number }[],
    };
  });

const scroll = (page: Page, left: number) =>
  page.evaluate((left) => ((window as any).view.scrollLeft = left), left);

for (const bundler of BUNDLERS) {
  test.describe(`virtual columns (${bundler})`, () => {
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
    test.describe.configure({ timeout: 120_000 });

    test('only the columns in view are drawn, the pinned one stays, the header lines up', async ({ page }) => {
      await mount(page, app);
      for (const left of [0, 30_000, 59_000]) {
        await scroll(page, left);
        const state = await read(page);
        expect(state.cells).toBeLessThanOrEqual(14);
        expect(state.drift).toBeLessThanOrEqual(0.5);
        expect(state.pinned).toBe(0);
        expect(state.covered).toBe(true);
        expect(state.indexes[0]).toBe(1);
        expect(state.count).toBe(String(COLUMNS));
        expect(state.ranges.at(-1)!.end).toBeGreaterThan(left / 140);
      }
      await scroll(page, 100_000);
      await expect.poll(async () => (await read(page)).last).toMatch(/^c499:/);
    });

    test('right to left: the pinned column stays at the right', async ({ page }) => {
      await mount(page, app, true);
      await scroll(page, -30_000);
      const state = await read(page);
      expect(state.indexes[1]).toBeGreaterThan(200);
      expect(state.pinnedEnd).toBeLessThanOrEqual(1);
      expect(state.drift).toBeLessThanOrEqual(0.5);
      expect(state.covered).toBe(true);
    });

    test('arrow keys walk the cells into columns that were not drawn, and back', async ({ page }) => {
      await mount(page, app);
      await page.locator('war-data-view [data-war-row][data-key="1"]').focus();
      const focused = () =>
        page.evaluate(() => {
          const view = (window as any).view;
          const cell = view.shadowRoot.activeElement as HTMLElement | null;
          const box = cell?.getBoundingClientRect();
          const port = view.getBoundingClientRect();
          return {
            column: Number(cell?.getAttribute('aria-colindex') ?? 0),
            text: cell?.getAttribute('aria-colindex') ? cell.textContent!.trim() : '',
            seen: !!box && box.left >= port.left - 1 && box.right <= port.right + 1,
          };
        });
      for (let column = 1; column <= 20; column++) {
        await page.keyboard.press('ArrowRight');
        await expect.poll(focused).toEqual({ column, text: `c${column - 1}:1`, seen: true });
      }
      // The wheel moves the columns under the focus: the cell keeps it while it is drawn.
      await scroll(page, 1900);
      await read(page);
      expect((await focused()).column).toBe(20);
      for (let column = 19; column >= 1; column--) {
        await page.keyboard.press('ArrowLeft');
        await expect.poll(focused).toEqual({ column, text: `c${column - 1}:1`, seen: true });
      }
      await page.keyboard.press('ArrowLeft');
      await expect.poll(async () => (await focused()).column).toBe(0);
    });

    test('a column resized while scrolled, and every column pinned, stay aligned', async ({ page }) => {
      await mount(page, app);
      await scroll(page, 30_000);
      await page.evaluate(() => {
        const view = (window as any).view;
        view.rowColumns = view.rowColumns.map((column: any, i: number) => (i % 7 ? column : { ...column, width: '260px' }));
      });
      await expect.poll(async () => (await read(page)).drift).toBeLessThanOrEqual(0.5);
      expect((await read(page)).covered).toBe(true);
      await page.evaluate(() => {
        const view = (window as any).view;
        view.scrollLeft = 0;
        view.rowColumns = view.rowColumns.slice(0, 6).map((column: any) => ({ ...column, pinned: true }));
      });
      await expect.poll(async () => (await read(page)).indexes).toEqual([1, 2, 3, 4, 5, 6]);
      expect((await read(page)).drift).toBeLessThanOrEqual(0.5);
    });

    test('with a checkbox and cellStyle: header and rows line up, the style follows its column', async ({ page }) => {
      await mount(page, app);
      await page.evaluate(() => {
        const view = (window as any).view;
        view.data = view.data.slice(0, 200);
        Object.assign(view, {
          rowColumns: view.rowColumns.slice(0, 40),
          selectionMode: 'checkbox',
          selectionOptions: {},
          theme: {
            cellStyle: (_: unknown, column: { field: string }) =>
              column.field === 'c3' ? { classes: 'hot', tokens: { 'cell-color': 'on' } } : undefined,
          },
        });
      });
      const look = () =>
        page.evaluate(async () => {
          const view = (window as any).view;
          await view.updateComplete;
          await new Promise((r) => setTimeout(r, 300));
          const root = view.shadowRoot as ShadowRoot;
          const heads = [...root.querySelectorAll<HTMLElement>('[role="columnheader"]')];
          const row = root.querySelectorAll<HTMLElement>('[data-war-row]')[1]!;
          // The checkbox cell is a "cell" part too: only cells of a column are compared.
          const cells = [...row.querySelectorAll<HTMLElement>('[part~="cell"][aria-colindex]')];
          const head = (cell: HTMLElement) =>
            heads.find((h) => h.getAttribute('aria-colindex') === cell.getAttribute('aria-colindex'));
          return {
            box: !!row.querySelector('input[type="checkbox"]'),
            drift: Math.max(...cells.map((cell) => Math.abs(cell.getBoundingClientRect().left - (head(cell)?.getBoundingClientRect().left ?? -9999)))),
            unpaired: heads.length - cells.length,
            oneLine: new Set(cells.map((cell) => Math.round(cell.getBoundingClientRect().top))).size,
            first: Math.round(cells[0]!.getBoundingClientRect().left - view.getBoundingClientRect().left),
            hot: [...row.querySelectorAll<HTMLElement>('.hot')].map(
              (cell) => `${cell.textContent!.trim()}|${cell.style.getPropertyValue('--war-dv-cell-color')}`,
            ),
          };
        });
      const aligned = { box: true, drift: 0, unpaired: 0, oneLine: 1 };
      await expect.poll(look).toMatchObject({ ...aligned, hot: ['c3:1|on'] });
      await scroll(page, 2500);
      await expect.poll(look).toMatchObject({ ...aligned, first: 0, hot: [] });
      await scroll(page, 0);
      await expect.poll(look).toMatchObject({ ...aligned, hot: ['c3:1|on'] });
      await page.evaluate(() => (window as any).view.shadowRoot.querySelectorAll('[data-war-row]')[1].focus());
      for (let press = 0; press < 12; press++) await page.keyboard.press('ArrowRight');
      await expect
        .poll(() => page.evaluate(() => (window as any).view.shadowRoot.activeElement?.textContent.trim()))
        .toBe('c11:1');
      await page.evaluate(() => {
        const view = (window as any).view;
        view.scrollLeft = 0;
        view.virtualization = { enabled: true, itemHeight: 40 };
      });
      await expect
        .poll(() =>
          page.evaluate(() => {
            const root = (window as any).view.shadowRoot as ShadowRoot;
            const cells = [...root.querySelectorAll<HTMLElement>('[data-war-row] [part~="cell"], [role="columnheader"]')];
            const hot = [...root.querySelector('[data-war-row]')!.querySelectorAll<HTMLElement>('.hot')];
            return {
              left: cells.filter((cell) => /position|grid-column/.test(cell.getAttribute('style') ?? '')).length,
              hot: hot.map((cell) => `${cell.textContent!.trim()}|${cell.style.getPropertyValue('--war-dv-cell-color')}`),
            };
          }),
        )
        .toEqual({ left: 0, hot: ['c3:0|on'] });
    });

    test('turned off, restacked or repinned, the table is as one that never had virtual columns', async ({ page }) => {
      await mount(page, app);
      /** Everything virtual columns could leave behind. */
      const left = () =>
        page.evaluate(async () => {
          const view = (window as any).view;
          await view.updateComplete;
          await new Promise((r) => setTimeout(r, 200));
          const root = view.shadowRoot as ShadowRoot;
          const cells = [...root.querySelectorAll<HTMLElement>('[role="gridcell"], [role="columnheader"]')];
          const row = root.querySelector('[data-war-row]')!;
          return {
            cells: row.querySelectorAll('[role="gridcell"]').length,
            styled: cells.filter((cell) => cell.getAttribute('style')).length,
            tracks: view.style.getPropertyValue('--war-data-view-row-template').split(' ').length,
            position: getComputedStyle(row.querySelector('[role="gridcell"]')!).position,
            sheets: root.adoptedStyleSheets.filter((sheet) => [...sheet.cssRules].some((rule) => rule.cssText.includes('max-content'))).length,
          };
        });
      const set = (props: object) => page.evaluate((props) => void Object.assign((window as any).view, props), props);
      const off = { enabled: true, itemHeight: 40 };
      const on = { ...off, columns: true };
      await page.evaluate(() => {
        const view = (window as any).view;
        view.data = view.data.slice(0, 200);
        view.rowColumns = view.rowColumns.slice(0, 40);
      });
      await set({ virtualization: off });
      await expect.poll(async () => (await left()).cells).toBe(40);
      const plain = await left();
      expect(plain).toMatchObject({ styled: 0, tracks: 40, position: 'static' });
      await set({ virtualization: on });
      await expect.poll(async () => (await left()).cells).toBeLessThanOrEqual(14);
      await set({ layout: 'list' });
      await page.waitForTimeout(200);
      await set({ layout: 'table', virtualization: off });
      await expect.poll(left).toEqual(plain);
      await set({ virtualization: on, tableReflow: 'stack', reflowBelow: 2000 });
      await expect.poll(async () => (await left()).styled).toBe(0);
      await set({ tableReflow: 'none' });
      await expect.poll(async () => (await left()).cells).toBeLessThanOrEqual(14);
      for (const pinned of [3, 0]) {
        await page.evaluate((pinned) => {
          const view = (window as any).view;
          view.rowColumns = view.rowColumns.map((column: any, i: number) => ({ ...column, pinned: i < pinned }));
        }, pinned);
        await expect.poll(async () => (await left()).position).toBe(pinned ? 'sticky' : 'static');
      }
      await set({ virtualization: off });
      await expect.poll(left).toEqual(plain);
    });
  });
}
