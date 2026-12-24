/**
 * DATA-A12, the P0 functions (F01-F04, F06, F08): every acceptance line, from
 * the component entry in minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & Record<string, any>;

const EVENTS = [
  'state-change',
  'state-restored',
  'state-persisted',
  'persist-error',
  'before-export',
  'after-export',
  'before-copy',
  'copied',
  'copy-error',
];

/** Mounts a paged table of 30 rows; `script` runs with the view before it is appended. */
async function mount(page: Page, app: App, script = '', stored?: [string, string]): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(
    ([events, script, stored]) => {
      localStorage.clear();
      if (stored) localStorage.setItem(stored[0]!, stored[1]!);
      const view = document.createElement('war-data-view') as View;
      view.style.cssText = 'display:block;width:700px;height:600px;overflow:auto';
      view.log = [];
      view.drawn = [];
      for (const name of events as string[])
        view.addEventListener(`war-${name}`, (event: any) => view.log.push([name, event.detail]));
      Object.assign(view, {
        keyField: 'id',
        layout: 'table',
        selectionMode: 'multiple',
        rowColumns: [
          { field: 'id', header: 'ID' },
          { field: 'name', header: 'Name' },
          { field: 'team', header: 'Team' },
        ],
        sortOptions: [{ field: 'name' }, { field: 'team' }, { field: 'id' }],
        paging: { pageSize: 10 },
        stateOptions: {},
        data: Array.from({ length: 30 }, (_, id) => ({
          id,
          name: `Row ${String(id).padStart(2, '0')}`,
          team: id % 2 ? 'b' : 'a',
        })),
      });
      new Function('view', script as string)(view);
      document.body.append(view);
      // The first row of every drawing, to catch a flash of the default view.
      const note = () => {
        const first = view.shadowRoot!.querySelector('[data-war-row]')?.getAttribute('data-key');
        if (first !== null && first !== undefined && view.drawn.at(-1) !== first) view.drawn.push(first);
      };
      new MutationObserver(note).observe(view.shadowRoot!, { childList: true, subtree: true });
    },
    [EVENTS, script, stored] as const,
  );
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
}

const inView = <T = unknown>(page: Page, script: string) =>
  page.evaluate(
    (script) => new Function('view', script)(document.querySelector('war-data-view')) as T,
    script,
  );
const settle = (page: Page) =>
  inView(page, 'return view.updateComplete.then(() => new Promise((r) => setTimeout(r, 100)))');
const events = (page: Page, name: string) =>
  inView<any[]>(page, `return view.log.filter(([n]) => n === '${name}').map(([, d]) => d)`);
const keys = (page: Page) =>
  inView<string[]>(
    page,
    "return [...view.shadowRoot.querySelectorAll('[data-war-row]')].map((r) => r.getAttribute('data-key'))",
  );
const said = (page: Page) =>
  page.locator('war-data-view [part="announcer-polite"]');

const ARRANGE = `
  view.setSort({ field: 'name', direction: 'desc' });
  view.setSearch('Row 1', 'api');
  view.rowColumns = [view.rowColumns[2], { ...view.rowColumns[0], width: '80px' }, { ...view.rowColumns[1], hidden: true }];
  view.selectedKeys = [12, 14];`;

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'state');
    });

    test('DATA-A12-F01 a snapshot survives JSON, restores in one go and says so', async ({ page }) => {
      await mount(page, app);
      await inView(page, ARRANGE);
      await settle(page);
      const saved = await inView<any>(page, 'view.saved = view.getState(); return view.saved');
      expect(saved.schemaVersion).toBe(1);
      expect(saved.selection).toEqual({ keys: [12, 14] });
      expect(await inView(page, 'return JSON.parse(JSON.stringify(view.getState()))')).toEqual(saved);
      const drawn = await keys(page);

      await inView(page, 'view.log = []; view.setState(view.getState())');
      await settle(page);
      expect(await keys(page)).toEqual(drawn);
      expect(await events(page, 'state-change')).toEqual([]);

      await inView(page, "view.setSearch('', 'api'); view.clearSort(); view.selectedKeys = []; view.rowColumns = view.rowColumns.map((c) => ({ ...c, hidden: false }));");
      await settle(page);
      await inView(page, 'view.log = []; view.setState(view.saved)');
      await settle(page);
      expect(await keys(page)).toEqual(drawn);
      expect(await inView(page, 'return view.getState()')).toEqual(saved);
      expect(await events(page, 'state-restored')).toHaveLength(1);
      await expect(said(page)).toHaveText('View restored');
    });

    test('DATA-A12-F01 partial and unknown parts of a state', async ({ page }) => {
      await mount(page, app);
      await inView(page, 'view.selectedKeys = [1]');
      await inView(page, "view.setState({ sort: [{ field: 'name', direction: 'desc' }], colour: 'red' })");
      await settle(page);
      expect((await keys(page))[0]).toBe('29');
      expect(await inView(page, 'return view.selectedKeys')).toEqual([1]);
      await inView(page, "view.setState({ v: 1, page: { page: 99, pageSize: 10 }, selection: { keys: [500] }, layout: { columns: [{ field: 'gone' }] } })");
      await settle(page);
      expect((await keys(page))[0]).toBe('9');
      expect(await inView(page, 'return view.selectedKeys')).toEqual([500]);
    });

    test('DATA-A12-F02 include and exclude choose the slices', async ({ page }) => {
      await mount(page, app);
      await inView(page, ARRANGE);
      await settle(page);
      expect(await inView(page, "return Object.keys(view.getState({ exclude: ['scroll', 'selection'] }))")).toEqual(
        ['v', 'schemaVersion', 'layout', 'sort', 'filters', 'grouping', 'page'],
      );
      const layout = await inView<any>(page, "return view.getState({ include: ['layout'] }).layout");
      expect(layout.columns).toEqual([
        { field: 'team' },
        { field: 'id', width: '80px' },
        { field: 'name', hidden: true },
      ]);
      await inView(page, "view.setState({ sort: [], selection: { keys: [1] } }, { include: ['sort'] })");
      await settle(page);
      expect(await inView(page, 'return view.selectedKeys')).toEqual([12, 14]);
      expect(await inView(page, 'return view.getSort()')).toEqual([]);
      await inView(page, 'view.stateOptions = { strictSlices: true }');
      const thrown = (script: string) =>
        inView<string>(page, `try { ${script}; return ''; } catch (error) { return error.message; }`);
      expect(await thrown("view.getState({ include: ['sort'], exclude: ['page'] })")).toContain('include or exclude');
      expect(await thrown("view.getState({ include: ['colour'] })")).toContain('unknown state slice "colour"');
    });

    test('DATA-A12-F03 saves after the quiet time and is back before the first drawing', async ({ page }) => {
      const persist = "view.stateOptions = { persistence: { key: 'grid', debounceMs: 200 } };";
      const stored = JSON.stringify({ version: 1, state: { v: 1, sort: [{ field: 'name', direction: 'desc' }] } });
      await mount(page, app, persist, ['war-data-view-state:grid', stored]);
      await settle(page);
      expect(await inView(page, 'return view.drawn')).toEqual(['29']);
      await inView(page, 'view.log = []');
      await inView(page, 'view.selectedKeys = [21]');
      await inView(page, 'view.selectedKeys = [22]');
      await expect.poll(async () => (await events(page, 'state-persisted')).length).toBe(1);
      expect(await inView(page, "return localStorage.getItem('war-data-view-state:grid')")).toContain('[22]');
      await inView(page, 'return view.clearPersistedState()');
      expect(await inView(page, "return localStorage.getItem('war-data-view-state:grid')")).toBeNull();
    });

    test('DATA-A12-F03 a full, a corrupt and a missing storage', async ({ page }) => {
      const persist = "view.stateOptions = { persistence: { key: 'grid', debounceMs: 0 } };";
      await mount(page, app, persist, ['war-data-view-state:grid', '{nope']);
      await expect.poll(async () => (await events(page, 'persist-error')).map((e) => e.phase)).toEqual(['load']);
      expect(await inView(page, "return localStorage.getItem('war-data-view-state:grid')")).toBeNull();
      await inView(page, "view.log = []; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; view.selectedKeys = [1];");
      await expect.poll(async () => (await events(page, 'persist-error')).map((e) => e.phase)).toEqual(['save']);

      const warnings: string[] = [];
      page.on('console', (entry) => warnings.push(entry.text()));
      const off = "Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('off', 'SecurityError'); } });";
      await openApp(page, app, 'fast');
      await page.evaluate(
        async ([off, persist]) => {
          new Function(off!)();
          for (const id of [1, 2]) {
            const view = document.createElement('war-data-view') as View;
            view.id = `v${id}`;
            view.log = [];
            view.addEventListener('war-state-persisted', () => view.log.push('saved'));
            new Function('view', persist!)(view);
            Object.assign(view, { keyField: 'id', selectionMode: 'multiple', data: [{ id: 1 }, { id: 2 }] });
            document.body.append(view);
            await view.updateComplete;
          }
        },
        [off, persist] as const,
      );
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => Object.assign(document.querySelector('#v1')!, { selectedKeys: [2] }));
      await expect
        .poll(() => page.evaluate(() => (document.querySelector('#v1') as View).log))
        .toEqual(['saved']);
      expect(warnings.filter((text) => text.includes('storage is unavailable'))).toHaveLength(1);
    });

    test('DATA-A12-F04 CSV reads back, is safe by default and can be changed or cancelled', async ({ page }) => {
      await mount(
        page,
        app,
        `view.data = [{ id: -1, name: '=SUM(A1)', team: 'say "hi", ok\\r\\nbye' }, { id: 2, name: null, team: 'עברית 🙂' }];
         view.rowColumns = [{ field: 'id', header: 'ID' }, { field: 'name', header: 'Name' }, { field: 'team' }];`,
      );
      const plain = await inView<string>(page, "return view.exportData({ csvOptions: { escapeFormulas: false } }).content");
      expect(plain).toBe('ID,Name,team\r\n-1,=SUM(A1),"say ""hi"", ok\r\nbye"\r\n2,,עברית 🙂');
      expect(await inView(page, 'return view.exportData().content')).toContain("'=SUM(A1)");
      expect(await inView(page, 'return view.exportData({ csvOptions: { bom: true } }).content.charCodeAt(0)')).toBe(0xfeff);
      expect(plain.charCodeAt(0)).not.toBe(0xfeff);
      await expect(said(page)).toHaveText('Exported 2 rows to CSV');
      await inView(page, "view.addEventListener('war-before-export', (e) => { e.detail.rows = e.detail.rows.slice(1); }, { once: true })");
      expect(await inView(page, 'return view.exportData()')).toMatchObject({ rowCount: 1 });
      await inView(page, "view.addEventListener('war-before-export', (e) => e.preventDefault(), { once: true })");
      expect(await inView(page, 'return view.exportData() === undefined')).toBe(true);
    });

    test('DATA-A12-F06 each scope, in the sort order and the column order', async ({ page }) => {
      await mount(page, app);
      await inView(page, "view.rowColumns = [view.rowColumns[1], view.rowColumns[0], { ...view.rowColumns[2], hidden: true }]; view.setSort({ field: 'name', direction: 'desc' }); view.filter = (row) => row.id < 25; view.selectedKeys = [3, 27, 11];");
      await settle(page);
      const lines = (options: string) =>
        inView<string[]>(page, `return view.exportData(${options}).content.split('\\r\\n')`);
      const onPage = await keys(page);
      expect((await lines("{ scope: 'page' }")).slice(1).map((l) => l.split(',')[1])).toEqual(onPage);
      expect(await lines("{ scope: 'selection' }")).toEqual(['Name,ID', 'Row 27,27', 'Row 11,11', 'Row 03,3']);
      const all = await lines("{ scope: 'all', columns: 'all' }");
      expect(all).toHaveLength(31);
      expect(all.slice(0, 2)).toEqual(['Name,ID,Team', 'Row 29,29,b']);
      await inView(page, 'view.selectedKeys = []');
      expect(await inView(page, "return view.getExportRowCount({ scope: 'selection' })")).toBe(0);
    });

    test('DATA-A12-F06 formatted values are the text of the cells', async ({ page }) => {
      await mount(page, app, "view.rowColumns = [{ field: 'id', header: 'ID', format: 'currency', currency: 'USD' }]; view.locale = 'en-US';");
      const cell = page.locator('war-data-view [data-war-row] [role="gridcell"]').first();
      await expect(cell).toHaveText('$0.00');
      expect(await inView(page, 'return view.exportData().content.split("\\r\\n")[1]')).toBe('$0.00');
    });

    test('DATA-A12-F08 Ctrl+C and the button copy text and HTML; requireGesture refuses code', async ({ page, context, browserName }) => {
      if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await mount(
        page,
        app,
        `view.stateOptions = { clipboard: {} };
         view.data = [{ id: 1, name: 'a\\tb', team: 'x\\ny' }, { id: 2, name: '"q"', team: 'z' }];
         const button = document.createElement('button');
         button.id = 'copy';
         button.textContent = 'Copy';
         button.onclick = () => view.copySelection();
         document.body.append(button);`,
      );
      await inView(page, 'view.selectedKeys = [1, 2]');
      // A script run by the test counts as a gesture, so say there is none.
      await inView(page, "Object.defineProperty(navigator, 'userActivation', { configurable: true, value: { isActive: false } })");
      await inView(page, 'view.stateOptions = { clipboard: { requireGesture: true } }');
      const refusal = await inView(page, "return view.copySelection().catch((error) => error.message)");
      expect(refusal).toBe('copying needs a user gesture');
      expect(await events(page, 'copy-error')).toEqual([{ message: 'copying needs a user gesture' }]);
      await inView(page, 'delete navigator.userActivation');
      await page.locator('#copy').click();
      await expect.poll(async () => (await events(page, 'copied')).length).toBe(1);
      expect((await events(page, 'copied'))[0].text).toBe('ID\tName\tTeam\n1\t"a\tb"\t"x\ny"\n2\t"""q"""\tz');
      await expect(said(page)).toHaveText('Copied 2 rows');
      await page.locator('war-data-view [data-war-row]').first().focus();
      await page.keyboard.press('ControlOrMeta+c');
      await expect.poll(async () => (await events(page, 'copied')).length).toBe(2);
    });

    test('DATA-A12-F08 a refused write reports once and leaves no unhandled rejection', async ({ page }) => {
      await mount(page, app, "view.stateOptions = { clipboard: {} };");
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { write: () => Promise.reject(new Error('denied')), writeText: () => Promise.reject(new Error('denied')) } }));
      await inView(page, 'view.selectedKeys = [1]; document.execCommand = () => false');
      await page.locator('war-data-view [data-war-row]').nth(2).focus();
      await page.keyboard.press('ControlOrMeta+c');
      await expect.poll(async () => (await events(page, 'copy-error')).length).toBe(1);
      await settle(page);
      expect(await events(page, 'copied')).toEqual([]);
      expect(errors).toEqual([]);
      expect(await inView(page, "return view.copySelection().catch((error) => error.message)")).toBe('denied');
    });

    test('DATA-A12-F03 kept columns come back and columns from outside follow the app', async ({ page }) => {
      const stored = JSON.stringify({ version: 1, state: { v: 1, layout: { columns: [{ field: 'id', width: '120px' }, { field: 'team', hidden: false, width: 'x;y' }], columnOrder: ['name', 'id', 'team'] } } });
      const script = "view.rowColumns = [{ field: 'id', width: '80px' }, { field: 'name' }, { field: 'team', hidden: true }]; view.stateOptions = { persistence: { key: 'grid', columns: true, debounceMs: 0 } };";
      await mount(page, app, script, ['war-data-view-state:grid', stored]);
      const columns = () => inView(page, "return view.rowColumns.map((c) => [c.field, c.width ?? '', !!c.hidden])");
      const restored = [['name', '', false], ['id', '120px', false], ['team', '', true]];
      expect(await columns()).toEqual(restored);
      await inView(page, "view.rowColumns = [{ field: 'id', width: '80px' }, { field: 'name' }, { field: 'team', hidden: true }]");
      await settle(page);
      expect(await columns()).toEqual(restored);
      await inView(page, "view.setState({ layout: { columns: [{ field: 'name', hidden: true }, { field: 'team' }] } })");
      await settle(page);
      expect(await columns()).toEqual([['name', '', true], ['team', '', true], ['id', '120px', false]]);
      await inView(page, "view.stateOptions = { validation: { allowedColumns: ['team'] } }");
      const link = await inView<string>(page, "const url = new URL(location.href); url.searchParams.set('view', 'j.' + btoa(JSON.stringify({ v: 1, layout: { columns: [{ field: 'team' }] } })).replace(/=+$/, '')); return url.toString()");
      await inView(page, `return view.applyShareLink(${JSON.stringify(link)})`);
      await settle(page);
      expect((await columns() as unknown[][])[0]).toEqual(['team', '', false]);
    });

    test('DATA-A12-F08 beforeCopy changes or cancels; without the Clipboard API, the copy command', async ({ page }) => {
      await mount(page, app, "view.stateOptions = { clipboard: {} };");
      await inView(page, "view.selectedKeys = [1]; view.addEventListener('war-before-copy', (e) => { e.detail.rows = [['changed']]; }); document.body.onclick = () => view.copySelection({ includeHeaders: false });");
      await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
      await inView(page, "document.addEventListener('copy', (e) => queueMicrotask(() => { view.pasted = e.clipboardData?.getData('text/plain'); }), true)");
      await page.locator('body').click({ position: { x: 750, y: 10 } });
      await expect.poll(async () => (await events(page, 'copied')).length).toBe(1);
      expect((await events(page, 'copied'))[0].text).toBe('changed');
      await inView(page, "document.execCommand = () => false; view.log = []");
      await page.locator('body').click({ position: { x: 750, y: 10 } });
      await expect.poll(async () => (await events(page, 'copy-error')).length).toBe(1);
      expect(await inView(page, 'return view.copySelection({ includeHeaders: false }).then((r) => r.text)')).toBe('changed');
      expect(await events(page, 'copied')).toEqual([]);
      await inView(page, "view.log = []; view.addEventListener('war-before-copy', (e) => e.preventDefault())");
      await page.locator('body').click({ position: { x: 750, y: 10 } });
      await settle(page);
      expect(await events(page, 'copied')).toEqual([]);
    });
  });
