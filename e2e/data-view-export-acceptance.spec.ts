/**
 * DATA-A12 F05, F07, F11 and F14 from the component entry in minified esbuild
 * and Vite builds, without console errors.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & Record<string, any>;

async function mount(page: Page, app: App, options = '{}', stored?: [string, string]): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => entry.type() === 'error' && errors.push(entry.text()));
  await openApp(page, app, 'fast');
  await page.evaluate(
    ([options, stored]) => {
      localStorage.clear();
      if (stored) localStorage.setItem(stored[0]!, stored[1]!);
      const view = document.createElement('war-data-view') as View;
      view.log = [];
      for (const name of ['export-warning', 'persist-error', 'state-migrated'])
        view.addEventListener(`war-${name}`, (event: any) => view.log.push([name, event.detail]));
      Object.assign(view, {
        keyField: 'id',
        layout: 'table',
        selectionMode: 'multiple',
        rowColumns: [{ field: 'id' }, { field: 'name' }, { field: 'team' }],
        data: [
          { id: 1, name: '=1+1', team: 'x', when: new Date(Date.UTC(2024, 0, 1)) },
          { id: 2, name: 'b', team: 'x', when: new Date(Date.UTC(2024, 0, 2)) },
        ],
      });
      view.stateOptions = new Function(`return (${options})`)();
      document.body.append(view);
    },
    [options, stored] as const,
  );
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  return errors;
}

const inView = <T = unknown>(page: Page, script: string) =>
  page.evaluate(
    (script) => new Function('view', script)(document.querySelector('war-data-view')) as T,
    script,
  );

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'state');
    });

    test('DATA-A12-F05 JSON with circular, BigInt and grouped metadata', async ({ page }) => {
      const errors = await mount(page, app);
      const out = await inView<string>(
        page,
        "const row = { id: 1n, when: new Date(0) }; row.self = row; view.rowColumns = [{ field: 'row' }, { field: 'team' }]; view.data = [{ id: 1, row, team: 'x' }]; return view.updateComplete.then(() => view.exportData({ format: 'json', groupBy: 'team', jsonOptions: { shape: 'grouped', includeMeta: true, dateFormat: 'epoch' } }).content)",
      );
      const body = JSON.parse(out);
      expect(body.data.x[0].row).toEqual({ id: '1', when: 0, self: '[Circular]' });
      expect(body.meta).toMatchObject({ count: 1, groupCounts: { x: 1 }, state: { v: 1 } });
      expect(await inView(page, 'return view.log.map(([n]) => n)')).toEqual(['export-warning']);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F07 a failing exportValue leaves the cell empty and is reported', async ({ page }) => {
      const errors = await mount(page, app);
      const text = await inView<string>(
        page,
        "view.rowColumns = [{ field: 'id' }, { field: 'name', exportValue: () => { throw new Error('boom'); } }, { field: 'team', exportable: false }]; return view.updateComplete.then(() => view.exportData({ columns: 'all' }).content)",
      );
      expect(text).toBe('id,name\r\n1,\r\n2,');
      expect(await inView(page, 'return view.log')).toEqual([['export-warning', { field: 'name', message: 'boom', rowCount: 2 }]]);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F11 the workbook is typed, outlined and keeps its sheet name legal', async ({ page }) => {
      const errors = await mount(page, app);
      const xml = await inView<string>(
        page,
        "view.rowColumns = [{ field: 'id' }, { field: 'name' }, { field: 'when' }, { field: 'team' }]; return view.updateComplete.then(() => view.exportDataAsync({ format: 'xlsx', groupBy: 'team', xlsxOptions: { sheetName: 'a[1]:/b', freezeHeader: true, autoWidth: true, outlineGroups: true } })).then((result) => new TextDecoder().decode(result.bytes))",
      );
      expect(xml).toContain('<sheet name="a1b"');
      expect(xml).toContain('<outlinePr summaryBelow="0"/>');
      expect(xml).toMatch(/<c r="B3" t="inlineStr" s="2">/);
      expect(xml).toContain('<c r="C3" s="3"><v>45292</v></c>');
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F14 migrates, and falls back when migrate throws', async ({ page }) => {
      const stored = JSON.stringify({ version: 1, state: { v: 1, selection: { keys: [2] } } });
      const persistence = (migrate: string, extra = '') =>
        `{ persistence: { key: 'm', version: 2, debounceMs: 0, ${extra} migrate: ${migrate} } }`;
      const errors = await mount(page, app, persistence('(old) => ({ ...old, selection: { keys: [1] } })'), ['war-data-view-state:m', stored]);
      expect(await inView(page, 'return view.selectedKeys')).toEqual([1]);
      expect(await inView(page, 'return view.log')).toEqual([['state-migrated', { from: 1, to: 2 }]]);
      await mount(page, app, persistence("() => { throw new Error('no'); }", "onIncompatible: 'keep-compatible',"), ['war-data-view-state:m', stored]);
      expect(await inView(page, 'return view.selectedKeys')).toEqual([2]);
      expect(await inView(page, 'return view.log')).toEqual([['persist-error', { phase: 'migrate', message: 'no' }]]);
      expect(errors).toEqual([]);
    });
  });
