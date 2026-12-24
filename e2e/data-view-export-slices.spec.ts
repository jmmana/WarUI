/**
 * DATA-A12 F21: the page keeps answering while a large export is written. The
 * longest wait between two turns of a zero-delay timer is how long it was held.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

const ROWS = 100_000;

/** A virtual list of `ROWS` rows; returns the errors the page reports from now on. */
async function openLargeView(page: Page, app: App): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => entry.type() === 'error' && errors.push(entry.text()));
  await openApp(page, app, 'fast');
  await page.evaluate((count) => {
    const view = document.createElement('war-data-view') as HTMLElement & Record<string, any>;
    Object.assign(view, {
      keyField: 'id',
      layout: 'table',
      virtual: true,
      stateOptions: {},
      rowColumns: [{ field: 'id' }, { field: 'name' }, { field: 'joined' }, { field: 'pay', excelFormat: '#,##0.00' }],
      data: Array.from({ length: count }, (_, id) => ({
        id,
        name: `Employee ${id}`,
        joined: new Date(Date.UTC(2024, 0, 1 + (id % 28))),
        pay: 1000 + id / 8,
      })),
    });
    view.style.cssText = 'display:block;height:300px;overflow:auto';
    document.body.append(view);
  }, ROWS);
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible({ timeout: 60_000 });
  await page.waitForLoadState('networkidle');  return errors;
}

/** Exports, and says how long the page was held at most. */
async function exportTimed(page: Page, options: Record<string, unknown>) {
  return page.evaluate(async (options) => {
    const view = document.querySelector('war-data-view') as any;
    await new Promise((resolve) => setTimeout(resolve, 500));
    let longest = 0;
    let last = performance.now();
    let isDone = false;
    const tick = (): void => {
      const now = performance.now();
      longest = Math.max(longest, now - last);
      last = now;
      if (!isDone) setTimeout(tick, 0);
    };
    setTimeout(tick, 0);
    const began = performance.now();
    const result = await view.exportDataAsync(options);
    isDone = true;
    longest = Math.max(longest, performance.now() - last);
    return { rows: result.rowCount, longest: Math.round(longest), total: Math.round(performance.now() - began) };
  }, options);
}

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      test.setTimeout(120_000);
      app = await loadApp(bundler, 'state');
    });

    test(`DATA-A12-F21 never holds the page over 50 ms while exporting ${ROWS} rows`, async ({ page }, info) => {
      test.setTimeout(180_000);
      const errors = await openLargeView(page, app);
      // A first export of each kind loads its code, which is not what is measured.
      await page.evaluate(async () => {
        const view = document.querySelector('war-data-view') as any;
        for (const format of ['csv', 'json', 'xlsx']) await view.exportDataAsync({ format, items: [] });
      });
      for (const format of ['csv', 'json', 'xlsx']) {
        const out = await exportTimed(page, { format });
        process.stdout.write(`GAP ${info.project.name} ${bundler} ${format} ${out.longest}ms of ${out.total}ms, ${out.rows} rows\n`);
        expect(out.rows).toBe(ROWS);
        expect.soft(out.longest, `${format}: longest wait in ms`).toBeLessThan(50);
      }
      expect(errors).toEqual([]);
    });

    test(`DATA-A12-F21 never holds the page over 50 ms while sorting ${ROWS} rows for export`, async ({ page }, info) => {
      test.setTimeout(180_000);
      const errors = await openLargeView(page, app);
      await page.evaluate(async () => {
        const view = document.querySelector('war-data-view') as any;
        view.selectionMode = 'multiple';
        // Names and pay in no order, so that sorting them is real work.
        view.data = view.data.map((row: any, i: number) => ({ ...row, name: `Employé ${(i * 7919) % 100_003}`, pay: (i * 6151) % 100_003 }));
        await view.exportDataAsync({ items: [] });
        await view.updateComplete;
        view.selectAll();
        await view.updateComplete;
      });
      for (const field of ['name', 'pay'])
        for (const scope of ['all', 'selection']) {
          await page.evaluate(async (field) => {
            const view = document.querySelector('war-data-view') as any;
            view.sortDescriptors = [{ field, direction: 'asc' }];
            await view.updateComplete;
            await new Promise((resolve) => setTimeout(resolve, 1500));
          }, field);
          const out = await exportTimed(page, { format: 'csv', scope });
          process.stdout.write(`SORT ${info.project.name} ${bundler} ${field} ${scope} ${out.longest}ms of ${out.total}ms, ${out.rows} rows\n`);
          expect(out.rows).toBe(ROWS);
          expect.soft(out.longest, `${field}, ${scope}: longest wait in ms`).toBeLessThan(50);
        }
      expect(errors).toEqual([]);
    });
  });
