/**
 * DATA-A12 F21: the page keeps answering while a large export is written. The
 * longest wait between two turns of a zero-delay timer is how long it was held.
 */
import { expect, test } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

const ROWS = 100_000;

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      test.setTimeout(120_000);
      app = await loadApp(bundler, 'state');
    });

    test(`DATA-A12-F21 never holds the page over 50 ms while exporting ${ROWS} rows`, async ({ page }, info) => {
      test.setTimeout(180_000);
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
      await page.waitForLoadState('networkidle');
      // A first export of each kind loads its code, which is not what is measured.
      await page.evaluate(async () => {
        const view = document.querySelector('war-data-view') as any;
        for (const format of ['csv', 'json', 'xlsx']) await view.exportDataAsync({ format, items: [] });
      });
      for (const format of ['csv', 'json', 'xlsx']) {
        const out = await page.evaluate(async (format) => {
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
          const result = await view.exportDataAsync({ format });
          isDone = true;
          longest = Math.max(longest, performance.now() - last);
          return { rows: result.rowCount, longest: Math.round(longest), total: Math.round(performance.now() - began) };
        }, format);
        process.stdout.write(`GAP ${info.project.name} ${bundler} ${format} ${out.longest}ms of ${out.total}ms, ${out.rows} rows\n`);
        expect(out.rows).toBe(ROWS);
        expect.soft(out.longest, `${format}: longest wait in ms`).toBeLessThan(50);
      }
      expect(errors).toEqual([]);
    });
  });
