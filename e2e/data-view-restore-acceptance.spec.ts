/**
 * DATA-A12 F09, F12, F13 and F15 from the component entry in minified esbuild
 * and Vite builds, without console errors.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & Record<string, any>;

/** `setup` is the body of a function of `view`, run before the view joins the page. */
async function mount(page: Page, app: App, setup: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => entry.type() === 'error' && errors.push(entry.text()));
  await openApp(page, app, 'fast');
  await page.evaluate((setup) => {
    const view = document.createElement('war-data-view') as View;
    Object.assign(view, {
      keyField: 'id',
      layout: 'table',
      selectionMode: 'multiple',
      rowColumns: [{ field: 'id' }, { field: 'name' }],
      data: Array.from({ length: 60 }, (_, id) => ({ id, name: `Row ${String(id).padStart(2, '0')}` })),
    });
    new Function('view', setup)(view);
    document.body.append(view);
  }, setup);
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  return errors;
}

const inView = <T = unknown>(page: Page, script: string) =>
  page.evaluate((script) => new Function('view', script)(document.querySelector('war-data-view')) as T, script);

const row = (page: Page, key: number) => page.locator(`war-data-view [data-war-row][data-key="${key}"]`);

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'state');
    });

    test('DATA-A12-F09 Back undoes a sort and keeps other parameters', async ({ page }) => {
      const errors = await mount(
        page,
        app,
        "history.replaceState(null, '', location.pathname + '?keep=1'); view.stateOptions = { persistence: { storage: 'url' }, urlSync: { format: 'params', paramPrefix: 'g_', historyMode: 'push' } }",
      );
      await inView(page, "view.setSort({ field: 'name', direction: 'desc' }, 'user')");
      await expect.poll(() => new URL(page.url()).search).toContain('g_sort=name.desc');
      await page.goBack();
      await expect.poll(() => inView(page, 'return view.getSort()')).toEqual([]);
      expect(new URL(page.url()).search).toBe('?keep=1');
      await page.goForward();
      await expect.poll(() => inView(page, 'return view.getSort()')).toEqual([{ field: 'name', direction: 'desc' }]);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F12 block shows busy and a late load applies', async ({ page }) => {
      const errors = await mount(
        page,
        app,
        "view.stateOptions = { persistence: { loadingBehavior: 'block', storage: { load: () => new Promise((done) => (window.answer = () => done({ version: 1, state: { v: 1, sort: [{ field: 'id', direction: 'desc' }] } }))), save: () => {}, remove: () => {} } } }",
      ).catch(() => []);
      await expect(page.locator('war-data-view')).toHaveAttribute('aria-busy', 'true');
      await page.evaluate(() => (window as any).answer());
      await expect(page.locator('war-data-view')).not.toHaveAttribute('aria-busy', 'true');
      await expect.poll(() => inView(page, 'return view.getSort()')).toEqual([{ field: 'id', direction: 'desc' }]);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F13 the anchor row returns to its place after rows arrive above', async ({ page }) => {
      const errors = await mount(page, app, "view.virtual = true; view.style.cssText = 'display:block;height:300px;overflow:auto'; view.stateOptions = {}");
      await inView(page, 'view.scrollTop = 700');
      await page.waitForTimeout(200);
      const offset = () =>
        inView<number>(page, "const row = view.shadowRoot.querySelector(`[data-war-row][data-key=\"${window.saved.scroll.anchorKey}\"]`); return row ? row.getBoundingClientRect().top - view.getBoundingClientRect().top : 9999");
      await inView(page, "window.saved = view.getState({ include: ['scroll'] })");
      const before = await offset();
      await inView(page, 'view.data = [...Array.from({ length: 100 }, (_, i) => ({ id: -1 - i, name: `New ${i}` })), ...view.data]; view.scrollTop = 0');
      await page.waitForTimeout(200);
      await inView(page, "view.setState(window.saved, { include: ['scroll'] })");
      await expect.poll(async () => Math.abs((await offset()) - before)).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F15 a key on a later page is shown, outlined and announced', async ({ page }) => {
      const errors = await mount(page, app, 'view.paging = { pageSize: 10 }; view.stateOptions = { deepLink: {} }');
      expect(await inView(page, 'return view.revealItem(45)')).toBe(true);
      await expect(row(page, 45)).toBeVisible();
      await expect(row(page, 45)).toHaveAttribute('data-war-highlight', '');
      expect(await row(page, 45).evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('solid');
      await expect(page.locator('war-data-view')).toContainText('Item 45, row 46 of 60');
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F22 a compressed link decodes and a tampered one is stripped', async ({ page }) => {
      const errors = await mount(page, app, "view.stateOptions = { validation: { allowedColumns: ['id', 'name'] } }");
      await inView(page, "view.setSearch('Row 1', 'user')");
      const link = await inView<string>(page, 'return view.getShareLink({ compress: true })');
      expect(link).toContain('view=z.');
      await inView(page, "view.setSearch('', 'user')");
      expect(await inView(page, `return view.applyShareLink(${JSON.stringify(link)})`)).toBe(true);
      expect(await inView(page, 'return view.searchText')).toBe('Row 1');
      const bad = btoa(JSON.stringify({ v: 1, filters: { search: '', facets: {}, expression: { field: 'salary', operator: 'equals', value: 1 } } }));
      await inView(page, `return view.applyShareLink('http://localhost/?view=j.${bad.replaceAll('=', '')}')`);
      await expect(page.locator('war-data-view')).toContainText('could not be applied');
      expect(await inView(page, 'return view.filterExpression ?? null')).toBeNull();
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F10 prints every row from its own frame and gives the focus back', async ({ page }) => {
      const errors = await mount(page, app, "view.virtual = true; view.style.cssText = 'display:block;height:200px;overflow:auto'");
      await page.evaluate(() => {
        const trigger = document.body.appendChild(document.createElement('button'));
        trigger.textContent = 'Print';
        const view = document.querySelector('war-data-view') as HTMLElement & { print(options: object): void };
        (window as any).seen = {};
        const append = document.body.appendChild.bind(document.body);
        // The frame's print is read before it is called; no dialog opens.
        document.body.appendChild = <T extends Node>(node: T): T => {
          const added = append(node);
          if (node instanceof HTMLIFrameElement) {
            const frame = node.contentWindow!;
            frame.print = () => {
              (window as any).seen.rows = frame.document.querySelectorAll('tbody tr').length;
              (window as any).seen.caption = frame.document.querySelector('caption')!.textContent;
              frame.dispatchEvent(new Event('afterprint'));
            };
          }
          return added;
        };
        trigger.focus();
        view.addEventListener('war-after-print', () => ((window as any).seen.after = true));
        trigger.addEventListener('click', () => view.print({ asTable: true, title: 'Pick list' }));
      });
      const trigger = page.getByRole('button', { name: 'Print', exact: true });
      await trigger.click();
      await expect.poll(() => page.evaluate(() => (window as any).seen)).toEqual({ rows: 60, caption: 'Pick list', after: true });
      await expect(page.locator('iframe')).toHaveCount(0);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F21 a long export reports progress, pauses between parts and cancels', async ({ page }) => {
      const errors = await mount(page, app, 'view.stateOptions = {}');
      const out = await page.evaluate(async () => {
        const view = document.querySelector('war-data-view') as any;
        const source = (signal?: AbortController) => ({
          total: 20000,
          fetchForExport: async ({ start, end }: { start: number; end: number }) => {
            if (start === 10000) signal?.abort();
            return Array.from({ length: end - start }, (_, at) => ({ id: start + at, name: 'n' }));
          },
        });
        let ticks = 0;
        const timer = setInterval(() => ticks++, 0);
        const done = await view.exportDataAsync({ source: source(), chunkSize: 5000 });
        clearInterval(timer);
        const controller = new AbortController();
        const cancelled = await view
          .exportDataAsync({ source: source(controller), chunkSize: 5000, signal: controller.signal })
          .catch((error: Error) => error.name);
        return { rows: done.rowCount, lines: done.content.split('\r\n').length, ticked: ticks > 0, cancelled };
      });
      expect(out).toEqual({ rows: 20000, lines: 20001, ticked: true, cancelled: 'AbortError' });
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F13 the focused row has its new aria-rowindex after a restore', async ({ page }) => {
      const errors = await mount(page, app, "view.virtual = true; view.a11y = {}; view.style.cssText = 'display:block;height:300px;overflow:auto'; view.stateOptions = {}; view.data = Array.from({ length: 500 }, (_, id) => ({ id, name: 'Row ' + id }))");
      await inView(page, 'return view.scrollToItemKey(301).then(() => view.focusItem(301))');
      await expect.poll(() => inView(page, "return view.shadowRoot.activeElement?.getAttribute('data-key')")).toBe('301');
      await inView(page, 'window.saved = view.getState()');
      await inView(page, 'view.data = [...Array.from({ length: 100 }, (_, at) => ({ id: 1000 + at, name: "New " + at })), ...view.data]; view.scrollTop = 0; view.shadowRoot.activeElement?.blur()');
      await expect.poll(() => inView(page, 'return view.shadowRoot.activeElement')).toBe(null);
      await inView(page, 'view.setState(window.saved, { restoreOptions: { restoreFocus: true } })');
      const focused = () =>
        inView(page, "const at = view.shadowRoot.activeElement; return [at?.getAttribute('data-key'), at?.getAttribute('aria-rowindex'), view.shadowRoot.querySelector('[role=grid]').getAttribute('aria-rowcount')]");
      // With `a11y`, rows are numbered without the header: row 302 of the data is now row 402.
      await expect.poll(focused).toEqual(['301', '402', '600']);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F21 useWorker writes the same CSV in a real worker', async ({ page }) => {
      const errors = await mount(page, app, 'view.stateOptions = {}');
      const out = await page.evaluate(async () => {
        const view = document.querySelector('war-data-view') as any;
        view.data = [{ id: 1, name: '=a,"b"' }, { id: 2, name: { deep: [1] } }, { id: 3, name: new Date(0) }];
        await view.updateComplete;
        const Real = Worker;
        const seen = { made: 0, answered: 0 };
        window.Worker = class extends Real {
          constructor(url: string | URL) {
            super(url);
            seen.made++;
            this.addEventListener('message', () => seen.answered++);
          }
        };
        const options = { values: 'raw', chunkSize: 2, csvOptions: { delimiter: ';', bom: true } };
        const plain = await view.exportDataAsync(options);
        const worked = await view.exportDataAsync({ ...options, useWorker: true });
        window.Worker = Real;
        return { ...seen, same: plain.content === worked.content, lines: worked.content.split('\r\n').length };
      });
      expect(out).toEqual({ made: 1, answered: 2, same: true, lines: 4 });
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F16 the view menu saves, marks changes and reverts by keyboard', async ({ page }) => {
      const errors = await mount(
        page,
        app,
        "localStorage.clear(); const menu = document.body.appendChild(document.createElement('div')); view.stateOptions = { savedViews: { menu } }",
      );
      await inView(page, "view.setSort({ field: 'name', direction: 'desc' }, 'user')");
      await page.getByRole('textbox', { name: 'View name' }).fill('Last first');
      await page.getByRole('button', { name: 'Save current as' }).click();
      await inView(page, "view.setSort([], 'user')");
      const trigger = page.getByRole('button', { name: 'Views: Last first (modified)' });
      await trigger.press('Enter');
      await expect(page.getByRole('menuitemradio', { name: 'Last first' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('menuitem', { name: 'Revert' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect.poll(() => inView(page, 'return view.getSort()')).toEqual([{ field: 'name', direction: 'desc' }]);
      await expect(page.getByRole('button', { name: 'Views: Last first', exact: true })).toBeFocused();
      expect(errors).toEqual([]);
    });
  });
