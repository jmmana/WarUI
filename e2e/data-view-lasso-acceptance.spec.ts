/**
 * DATA-A07 F14 and F15, one test per acceptance line, from the component entry
 * alone in minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & Record<string, unknown> & { selectedKeys: number[]; changes: number; log: string[] };

/** Tiles in three columns, with the two lasso callbacks and change events recorded. */
async function mount(page: Page, app: App, props: Record<string, unknown> = {}, count = 7): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(
    ({ props, count }) => {
      const view = document.createElement('war-data-view') as View;
      view.style.cssText =
        'display:block;width:600px;height:300px;overflow:auto;--war-data-view-columns:3;--war-data-view-row-gap:20px;--war-data-view-column-gap:20px';
      view.setAttribute('layout', 'grid');
      view.changes = 0;
      view.log = [];
      view.addEventListener('war-selection-change', () => (view.changes += 1));
      Object.assign(view, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        selectionMode: 'multiple',
        lassoSelection: true,
        onLassoStart: () => view.log.push('start'),
        onLassoEnd: (end: { keys: number[]; cancelled: boolean }) => view.log.push(end.cancelled ? 'cancelled' : 'end'),
        selectionOptions: { isItemSelectable: (_: unknown, key: number) => key !== 4 },
        data: Array.from({ length: count }, (_, id) => ({ id, name: `Item ${id}` })),
        ...props,
      });
      document.body.append(view);
    },
    { props, count },
  );
  await expect(row(page, 0)).toBeVisible();
  // The drag code is loaded on demand.
  await page.waitForLoadState('networkidle');
}

const row = (page: Page, key: number) => page.locator(`war-data-view [data-war-row][data-key="${key}"]`);
const read = <T>(page: Page, field: 'selectedKeys' | 'changes' | 'log' | 'scrollTop'): Promise<T> =>
  page.evaluate((field) => (document.querySelector('war-data-view') as View)[field] as T, field);
const selected = async (page: Page): Promise<number[]> =>
  [...(await read<number[]>(page, 'selectedKeys'))].sort((a, b) => a - b);

async function box(page: Page, key: number) {
  return (await row(page, key).boundingBox())!;
}

/** The free cells beside tile 6. */
async function empty(page: Page) {
  const last = await box(page, 6);
  return { x: last.x + 2.5 * last.width + 40, y: last.y + last.height / 2 };
}

/** Presses on empty space and moves to the middle of a tile. */
async function dragTo(page: Page, key: number): Promise<void> {
  const from = await empty(page);
  const to = await box(page, key);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
}

/** Drags from the gap beside tile 0 to near the bottom edge of the list. */
async function dragToEdge(page: Page): Promise<{ x: number; y: number }> {
  const first = await box(page, 0);
  const list = (await page.locator('war-data-view').boundingBox())!;
  const to = { x: first.x + 4, y: list.y + list.height - 8 };
  await page.mouse.move(first.x + first.width + 8, first.y + 4);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  return to;
}

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    let errors: string[];
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'selection');
    });
    test.beforeEach(({ page }) => {
      errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
    });
    test.afterEach(() => expect(errors).toEqual([]));

    test('DATA-A07-F14 a press below the threshold on empty space clears the selection', async ({ page }) => {
      await mount(page, app, { selectedKeys: [1] });
      const from = await empty(page);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x + 2, from.y + 1);
      await page.mouse.up();
      expect(await selected(page)).toEqual([]);
      expect(await read<string[]>(page, 'log')).toEqual([]);
    });

    test('DATA-A07-F14 contain mode leaves partly covered tiles out', async ({ page }) => {
      await mount(page, app, { lassoIntersectMode: 'contain' });
      await dragTo(page, 3);
      await page.mouse.up();
      expect(await selected(page)).not.toContain(3);
      await mount(page, app);
      await dragTo(page, 3);
      await page.mouse.up();
      expect(await selected(page)).toContain(3);
    });

    test('DATA-A07-F14 Escape during a drag brings the earlier selection back', async ({ page }) => {
      await mount(page, app, { selectedKeys: [0] });
      await dragTo(page, 3);
      await page.keyboard.press('Escape');
      await page.mouse.up();
      expect(await selected(page)).toEqual([0]);
      expect(await read<string[]>(page, 'log')).toEqual(['start', 'cancelled']);
    });

    test('DATA-A07-F14 a tile that cannot be selected is never taken', async ({ page }) => {
      await mount(page, app);
      await dragTo(page, 3);
      await page.mouse.up();
      const keys = await selected(page);
      expect(keys).toContain(5);
      expect(keys).not.toContain(4);
      expect(await read<string[]>(page, 'log')).toEqual(['start', 'end']);
    });

    test('DATA-A07-F15 rows that leave the window stay selected, with one change event', async ({ page }) => {
      await mount(page, app, { virtual: true, autoScrollSpeed: 'fast' }, 2000);
      await dragToEdge(page);
      await expect.poll(() => read<number>(page, 'scrollTop')).toBeGreaterThan(900);
      await expect(row(page, 0)).toHaveCount(0);
      expect(await read<number>(page, 'changes')).toBe(0);
      await page.mouse.up();
      const keys = await selected(page);
      const firstColumn = keys.filter((key) => key % 3 === 0);
      expect(firstColumn[0]).toBe(0);
      expect(firstColumn).toEqual(Array.from({ length: firstColumn.length }, (_, n) => n * 3));
      expect(await read<number>(page, 'changes')).toBe(1);
    });

    test('DATA-A07-F15 autoscroll stops when the pointer leaves the edge zone', async ({ page }) => {
      await mount(page, app, { virtual: true, autoScrollEdge: 40 }, 2000);
      const at = await dragToEdge(page);
      await expect.poll(() => read<number>(page, 'scrollTop')).toBeGreaterThan(100);
      await page.mouse.move(at.x, at.y - 140);
      await page.waitForTimeout(100);
      const stopped = await read<number>(page, 'scrollTop');
      await page.waitForTimeout(400);
      expect(await read<number>(page, 'scrollTop')).toBe(stopped);
      await page.mouse.up();
    });

    test('DATA-A07-F15 toggle mode inverts against the selection before the drag', async ({ page }) => {
      await mount(page, app, { selectedKeys: [0, 5], lassoModifierBehavior: 'toggle' });
      await page.keyboard.down('Control');
      await dragTo(page, 3);
      await page.mouse.up();
      await page.keyboard.up('Control');
      const keys = await selected(page);
      expect(keys).toContain(0);
      expect(keys).toContain(3);
      expect(keys).not.toContain(5);
      expect(await read<number>(page, 'changes')).toBe(1);
    });
  });
