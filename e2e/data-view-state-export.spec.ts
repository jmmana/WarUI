/**
 * State, export, clipboard, saved views, links and print in a bundled app that
 * imports the component entry only and sets only the documented properties.
 */
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App, type Code } from './data-view-app.js';

const COLUMNS = [
  { field: 'id', header: 'ID' },
  { field: 'name', header: 'Name' },
];

async function mount(page: Page, app: App, props: Record<string, unknown> = {}, code: Code = 'fast'): Promise<void> {
  await openApp(page, app, code);
  await page.evaluate(
    async ([props, columns]) => {
      const element = document.createElement('war-data-view') as HTMLElement & Record<string, unknown>;
      element.id = 'view';
      element.style.cssText = 'display:block;width:600px;height:300px;overflow:auto';
      Object.assign(element, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        rowColumns: columns,
        data: Array.from({ length: 60 }, (_, id) => ({ id, name: `Item ${String(id).padStart(2, '0')}` })),
        ...props,
      });
      const events: [string, unknown][] = [];
      for (const name of ['state-restored', 'state-persisted', 'state-migrated', 'state-rejected', 'copied', 'views-change', 'item-revealed', 'url-state-change', 'before-print', 'after-print'])
        element.addEventListener(`war-${name}`, (event) => events.push([name, (event as CustomEvent).detail]));
      Object.assign(window, { view: element, events });
      document.body.append(element);
      await (element as unknown as { updateComplete: Promise<void> }).updateComplete;
    },
    [props, COLUMNS] as const,
  );
}

/** Runs `script` with `view` and `events` in scope. */
const run = <T>(page: Page, script: string): Promise<T> => page.evaluate(`(async () => { ${script} })()`) as Promise<T>;
const rows = (page: Page) => page.locator('#view [data-war-row]');
/** The first call fetches the code; a later one answers at once. */
const warm = async (page: Page) => {
  await run(page, 'view.getState()');
  await expect.poll(() => run(page, 'return !!view.getState().sort')).toBe(true);
};

async function download(page: Page, script: string): Promise<{ name: string; bytes: Buffer }> {
  const [file] = await Promise.all([page.waitForEvent('download'), run(page, script)]);
  return { name: file.suggestedFilename(), bytes: await readFile((await file.path())!) };
}

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'state');
    });

    test('a plain list downloads no state code, and a failed download leaves the rows', async ({ page }) => {
      const asked: string[] = [];
      page.on('request', (request) => asked.push(request.url()));
      await mount(page, app);
      await expect(rows(page).first()).toBeVisible();
      expect(asked.some((url) => url.endsWith(app.chunk))).toBe(false);
      await page.unrouteAll();
      await mount(page, app, { stateOptions: {} }, 'fails');
      await expect(rows(page).first()).toBeVisible();
    });

    test('F01 F02 the state is read and applied, whole or by slice', async ({ page }) => {
      await mount(page, app, { stateOptions: {} });
      const got = await run<{ whole: string[]; part: string[]; sort: string; kept: string }>(page, `
        view.setSort({ field: 'name', direction: 'desc' });
        view.selectedKeys = [3];
        const saved = JSON.parse(JSON.stringify(view.getState()));
        view.setSort({ field: 'name', direction: 'asc' });
        view.selectedKeys = [];
        view.setState(saved, { include: ['selection'] });
        const kept = view.getSort()[0].direction;
        view.setState(saved);
        await view.updateComplete;
        return { whole: Object.keys(saved), part: Object.keys(view.getState({ include: ['sort'] })), kept, sort: view.getSort()[0].direction };`);
      expect(got.whole).toEqual(expect.arrayContaining(['layout', 'sort', 'filters', 'selection']));
      expect(got.part).toEqual(['v', 'schemaVersion', 'sort']);
      expect(got.kept).toBe('asc');
      expect(got.sort).toBe('desc');
      expect(await run(page, 'return view.selectedKeys')).toEqual([3]);
    });

    test('F03 F14 the state is kept in storage, restored and migrated', async ({ page }) => {
      const persistence = { key: 'k', debounceMs: 0 };
      await mount(page, app, { stateOptions: { persistence } });
      await run(page, `view.setSort({ field: 'name', direction: 'desc' });`);
      await expect.poll(() => run(page, `return localStorage.getItem('war-data-view-state:k') ?? ''`)).toContain('desc');
      await mount(page, app, { stateOptions: { persistence } });
      await expect(rows(page).first()).toContainText('Item 59');
      await mount(page, app);
      await run(page, `view.stateOptions = { persistence: { key: 'k', debounceMs: 0, version: 2, migrate: (old) => old } };`);
      await expect.poll(() => run(page, `return events.map(([name]) => name)`)).toContain('state-migrated');
      await run(page, 'await view.clearPersistedState()');
      expect(await run(page, `return localStorage.getItem('war-data-view-state:k')`)).toBeNull();
    });

    test('F04 F06 F07 CSV is downloaded by the first call, scoped and mapped', async ({ page }) => {
      await mount(page, app, { selectedKeys: [1, 2] });
      const file = await download(page, `
        view.rowColumns = [{ field: 'id', header: 'ID', exportable: false }, { field: 'name', header: 'Name', exportValue: (row) => row.name + ', "x"' }];
        view.exportData({ format: 'csv', scope: 'selection', download: true });`);
      expect(file.name).toBe('export.csv');
      expect(file.bytes.toString('utf8')).toBe('Name\r\n"Item 01, ""x"""\r\n"Item 02, ""x"""');
      console.log(`FILE ${bundler} csv ${file.bytes.toString('base64')}`);
      expect(await run(page, `return view.getExportRowCount({ scope: 'all' })`)).toBe(60);
    });

    test('F05 JSON keeps the types', async ({ page }) => {
      await mount(page, app);
      const file = await download(page, `view.exportData({ format: 'json', download: true });`);
      expect(JSON.parse(file.bytes.toString('utf8'))).toHaveLength(60);
      expect(JSON.parse(file.bytes.toString('utf8'))[1]).toEqual({ id: 1, name: 'Item 01' });
    });

    test('F11 XLSX is downloaded and its writer arrives only then', async ({ page }) => {
      const asked: string[] = [];
      page.on('request', (request) => asked.push(request.url()));
      await mount(page, app, { stateOptions: {} });
      const before = asked.length;
      const file = await download(page, `view.exportData({ format: 'xlsx', download: true, xlsxOptions: { sheetName: 'Items' } });`);
      expect(asked.length).toBeGreaterThan(before);
      expect(file.name).toBe('export.xlsx');
      console.log(`FILE ${bundler} xlsx ${file.bytes.toString('base64')}`);
    });

    test('F08 the selection is copied, by call and by Ctrl+C', async ({ page, context }) => {
      test.skip(test.info().project.name !== 'chromium', 'Only Chromium lets a test read the clipboard');
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await mount(page, app, { selectedKeys: [1], stateOptions: { clipboard: { formats: ['text'] } } });
      await run(page, 'await view.copySelection()');
      expect(await run(page, 'return navigator.clipboard.readText()')).toContain('Item 01');
      await run(page, `await navigator.clipboard.writeText(''); view.selectedKeys = [2];`);
      await rows(page).first().focus();
      await page.keyboard.press('ControlOrMeta+c');
      await expect.poll(() => run(page, 'return navigator.clipboard.readText()')).toContain('Item 02');
    });

    test('F09 the state is written to the URL and read back', async ({ page }) => {
      const stateOptions = { persistence: { storage: 'url' }, urlSync: { paramPrefix: 'x.', include: ['sort'] } };
      await mount(page, app, { stateOptions });
      await run(page, `view.setSort({ field: 'name', direction: 'desc' });`);
      await expect.poll(() => run(page, `return new URLSearchParams(location.search).get('x.state') ?? ''`)).toContain('desc');
      await run(page, `
        const next = document.createElement('war-data-view');
        Object.assign(next, { keyField: 'id', data: view.data, fieldMap: view.fieldMap, stateOptions: view.stateOptions });
        document.body.append(next);
        window.next = next;`);
      await expect.poll(() => run(page, 'return window.next.getSort()[0]?.direction')).toBe('desc');
    });

    test('F10 print draws the print view and restores the list', async ({ page }) => {
      await mount(page, app, { selectedKeys: [1] });
      await run(page, `window.print = () => {
          const shown = [...view.shadowRoot.querySelectorAll('[data-war-row]')].filter((row) => !row.hasAttribute('data-war-print-hidden'));
          window.printed = { title: document.title, printing: view.hasAttribute('data-war-printing'), rows: shown.length };
          dispatchEvent(new Event('afterprint'));
        };
        view.print({ title: 'My items', scope: 'selection' });`);
      await expect.poll(() => run(page, `return events.map(([name]) => name)`)).toEqual(['before-print', 'after-print']);
      expect(await run(page, 'return window.printed')).toEqual({ title: 'My items', printing: true, rows: 1 });
      expect(await run(page, `return view.hasAttribute('data-war-printing')`)).toBe(false);
    });

    test('F12 a custom store saves and loads the state', async ({ page }) => {
      await mount(page, app);
      await run(page, `
        const kept = new Map([['war-data-view-state:s', { version: 1, state: { v: 1, sort: [{ field: 'name', direction: 'desc' }] } }]]);
        window.kept = kept;
        const storage = { load: async (key) => kept.get(key), save: (key, value) => void kept.set(key, value), remove: (key) => void kept.delete(key) };
        view.stateOptions = { persistence: { key: 's', debounceMs: 0, storage } };`);
      await expect(rows(page).first()).toContainText('Item 59');
      await run(page, `view.setSort({ field: 'name', direction: 'asc' });`);
      await expect.poll(() => run(page, `return JSON.stringify(window.kept.get('war-data-view-state:s'))`)).toContain('"asc"');
    });

    test('F13 the scroll comes back to the same row', async ({ page }) => {
      await mount(page, app, { stateOptions: {} });
      const got = await run<{ anchor: unknown; back: number; top: number }>(page, `
        view.scrollTop = 400;
        const saved = view.getState({ include: ['scroll'] });
        const top = view.scrollTop;
        view.scrollTop = 0;
        view.setState(saved);
        await new Promise((resolve) => setTimeout(resolve, 100));
        return { anchor: saved.scroll.anchorKey, top, back: view.scrollTop };`);
      expect(got.anchor).toBeGreaterThan(0);
      expect(Math.abs(got.back - got.top)).toBeLessThanOrEqual(1);
    });

    test('F15 an item has a link and is revealed', async ({ page }) => {
      await mount(page, app, { stateOptions: { deepLink: { onResolve: 'select' } } });
      await warm(page);
      expect(await run<string>(page, 'return view.getItemLink(42)')).toContain('item=42');
      expect(await run(page, 'return view.revealItem(42)')).toBe(true);
      expect(await run(page, 'return view.selectedKeys')).toEqual([42]);
    });

    test('F16 views are saved, applied and deleted', async ({ page }) => {
      await mount(page, app, { stateOptions: { savedViews: { key: 'sv' } } });
      const got = await run<{ names: string[]; sort: string; left: number }>(page, `
        view.setSort({ field: 'name', direction: 'desc' });
        const id = view.saveView('Desc');
        view.setSort({ field: 'name', direction: 'asc' });
        view.applyView(id);
        const sort = view.getSort()[0].direction;
        const names = view.listViews().map((one) => one.name);
        view.deleteView(id);
        return { names, sort, left: view.listViews().length };`);
      expect(got).toEqual({ names: ['Desc'], sort: 'desc', left: 0 });
    });

    test('F22 a share link restores the state and a bad one is rejected', async ({ page }) => {
      await mount(page, app, { stateOptions: { validation: { maxSearchLength: 5 } } });
      await warm(page);
      const got = await run<{ sort: string; bad: boolean }>(page, `
        view.setSort({ field: 'name', direction: 'desc' });
        const link = await view.getShareLink({ compress: true });
        view.setSort({ field: 'name', direction: 'asc' });
        await view.applyShareLink(link);
        const sort = view.getSort()[0].direction;
        const bad = await view.applyShareLink(location.origin + '/?view=%%%');
        return { sort, bad };`);
      expect(got).toEqual({ sort: 'desc', bad: false });
      expect(await run(page, `return events.map(([name]) => name)`)).toContain('state-rejected');
    });
  });
