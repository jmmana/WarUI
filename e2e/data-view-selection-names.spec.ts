/**
 * DATA-A07: the names of the specification that needed new code, and the F19
 * acceptance list, from the component entry in minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & Record<string, any>;

/** Mounts a list; `script` runs in the page with the view, before it is appended. */
async function mount(page: Page, app: App, script = '', after = ''): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(
    ([script, after]) => {
      const view = document.createElement('war-data-view') as View;
      view.style.cssText = 'display:block;width:600px;height:500px;overflow:auto';
      view.log = [];
      view.addEventListener('war-selection-change', (event: any) => view.log.push(event.detail.source));
      Object.assign(view, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        selectionMode: 'multiple',
        data: Array.from({ length: 9 }, (_, id) => ({ id, name: `Item ${id}` })),
      });
      new Function('view', script!)(view);
      document.body.append(view);
      new Function('view', after!)(view);
    },
    [script, after],
  );
  await expect(row(page, 0)).toBeVisible();
  await page.waitForLoadState('networkidle');
}

const row = (page: Page, key: number) => page.locator(`war-data-view [data-war-row][data-key="${key}"]`);
const part = (page: Page, name: string) => page.locator(`war-data-view [part="${name}"]`);
const inView = <T = unknown>(page: Page, script: string) =>
  page.evaluate(
    (script) => new Function('view', script)(document.querySelector('war-data-view')) as T,
    script,
  );
const selected = async (page: Page) =>
  inView<number[]>(page, 'return [...view.selectedKeys].sort((a, b) => a - b)');
const focused = (page: Page) =>
  inView<string>(page, "return view.shadowRoot.activeElement?.getAttribute('data-key')");

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'selection');
    });

    test('DATA-A07-F04 rangeOrder data follows the source order', async ({ page }) => {
      const sorted = "view.sortDescriptors = [{ field: 'name', direction: 'desc' }];";
      const shuffled = 'view.data = [0, 2, 4, 1, 3].map((id) => ({ id, name: `Item ${id}` }));';
      await mount(page, app, `${shuffled}${sorted} view.selectionOptions = { rangeOrder: 'data' };`);
      await row(page, 0).click();
      await row(page, 4).click({ modifiers: ['Shift'] });
      expect(await selected(page)).toEqual([0, 2, 4]);
      await inView(page, "view.selectionOptions = { rangeOrder: 'visual' }");
      await row(page, 4).click({ modifiers: ['Shift'] });
      expect(await selected(page)).toEqual([0, 1, 2, 3, 4]);
    });

    test('DATA-A07-F05 F10 renderCheckbox, and a non-selectable box is disabled with its reason', async ({ page }) => {
      await mount(
        page,
        app,
        "view.selectionMode = 'checkbox'; view.selectionOptions = { isItemSelectable: (_, key) => key !== 2, nonSelectableReason: () => 'Archived' };",
      );
      await expect(row(page, 2).getByRole('checkbox')).toBeDisabled();
      await expect(row(page, 2).getByRole('checkbox')).toHaveAttribute('title', 'Archived');
      await inView(
        page,
        `view.selectionOptions = { renderCheckbox: ({ label, checked, toggle }) => {
          const button = document.createElement('button');
          button.textContent = (checked ? 'x ' : 'o ') + label;
          button.onclick = (event) => { event.stopPropagation(); toggle(event); };
          return button;
        } };`,
      );
      await page.getByRole('button', { name: 'o Select Item 1' }).click();
      expect(await selected(page)).toEqual([1]);
      await expect(page.getByRole('button', { name: 'x Select Item 1' })).toBeVisible();
    });

    test('DATA-A07-F06 showSelectAll and selectAllScope page', async ({ page }) => {
      await mount(page, app, "view.selectionOptions = { showSelectAll: true, selectAllScope: 'page', totalCount: 500 };");
      await part(page, 'select-all-checkbox').click();
      expect((await selected(page)).length).toBe(9);
      await expect(part(page, 'select-all-banner')).toHaveCount(0);
      await inView(page, 'view.selectionOptions = { showSelectAll: false }');
      await expect(part(page, 'select-all-checkbox')).toHaveCount(0);
    });

    test('DATA-A07-F07 selectAllScope dataset and renderSelectAllBanner', async ({ page }) => {
      await mount(
        page,
        app,
        "view.selectionMode = 'checkbox'; view.selectionOptions = { selectAllScope: 'dataset', totalCount: 500 };",
      );
      await part(page, 'select-all-checkbox').click();
      expect(await inView(page, 'return view.getSelectionModel()')).toMatchObject({ mode: 'exclude', count: 500 });
      await part(page, 'select-all-checkbox').click();
      expect(await inView(page, 'return view.getSelectionModel()')).toMatchObject({ mode: 'include', count: 0 });
      await inView(
        page,
        `view.selectionOptions = { totalCount: 500, renderSelectAllBanner: ({ total, selectAll }) => {
          const button = document.createElement('button');
          button.textContent = 'Take all ' + total;
          button.onclick = selectAll;
          return button;
        } };`,
      );
      await part(page, 'select-all-checkbox').click();
      await page.getByRole('button', { name: 'Take all 500' }).click();
      expect(await inView(page, 'return view.getSelectionModel()')).toMatchObject({ mode: 'exclude', count: 500 });
    });

    test('DATA-A07-F10 disabledBehavior skip-focus passes over disabled rows', async ({ page }) => {
      await mount(
        page,
        app,
        "view.selectionOptions = { disabledBehavior: 'skip-focus', isItemDisabled: (_, key) => key === 0 || key === 2 };",
      );
      await row(page, 1).click();
      await page.keyboard.press('ArrowDown');
      expect(await focused(page)).toBe('3');
      await page.keyboard.press('ArrowUp');
      expect(await focused(page)).toBe('1');
      await page.keyboard.press('Home');
      expect(await focused(page)).toBe('1');
      await inView(page, 'view.selectionOptions = { isItemDisabled: (_, key) => key === 2 }');
      await page.keyboard.press('ArrowDown');
      expect(await focused(page)).toBe('2');
    });

    test('DATA-A07-F13 batchSelectionEvents false emits during the drag', async ({ page }) => {
      await mount(
        page,
        app,
        `view.setAttribute('layout', 'grid');
         view.style.cssText += ';--war-data-view-columns:3;--war-data-view-row-gap:20px;--war-data-view-column-gap:20px';
         view.data = Array.from({ length: 7 }, (_, id) => ({ id, name: 'Item ' + id }));
         view.lassoSelection = true; view.selectionOptions = { batchSelectionEvents: false };`,
      );
      const last = (await row(page, 6).boundingBox())!;
      const middle = (await row(page, 4).boundingBox())!;
      const first = (await row(page, 0).boundingBox())!;
      await page.mouse.move(last.x + 2.5 * last.width + 40, last.y + last.height / 2);
      await page.mouse.down();
      await page.mouse.move(middle.x + middle.width / 2, middle.y + middle.height / 2, { steps: 5 });
      await expect.poll(() => inView<number>(page, 'return view.log.length')).toBeGreaterThan(0);
      await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2, { steps: 5 });
      await expect.poll(async () => (await selected(page)).length).toBeGreaterThan(4);
      await page.mouse.up();
      expect(await inView<number>(page, 'return view.log.length')).toBeGreaterThan(1);
    });

    test('DATA-A07-F16 renderBulkBar draws the bar', async ({ page }) => {
      await mount(
        page,
        app,
        `view.selectionOptions = { bulkActions: [{ id: 'a', label: 'Assign' }], onBulkAction: (action, keys) => view.log.push(action.id + keys.length),
          renderBulkBar: ({ count, run }) => {
            const button = document.createElement('button');
            button.textContent = 'Mine ' + count;
            button.onclick = () => run('a');
            return button;
          } };`,
      );
      await row(page, 1).click();
      await page.getByRole('button', { name: 'Mine 1' }).click();
      await expect.poll(() => inView<string[]>(page, 'return view.log')).toContain('a1');
    });

    for (const controlled of [false, true])
      test(`DATA-A07-F19 presets, one event per call, controlled ${controlled}`, async ({ page }) => {
        await mount(
          page,
          app,
          `view.selectionOptions = { controlled: ${controlled}, isItemDisabled: (_, key) => key === 4 };
           view.onSelectionChange = (change) => { view.changes = (view.changes || 0) + 1; ${controlled ? 'view.selectedKeys = change.keys;' : ''} };`,
        );
        const call = async (script: string) =>
          inView<[unknown, number]>(page, `view.changes = 0; const result = ${script}; return [result, view.changes]`);
        expect(await call('view.selectWhere((item) => item.id < 6)')).toEqual([5, 1]);
        expect(await selected(page)).toEqual([0, 1, 2, 3, 5]);
        expect(await call('view.invertSelection()')).toEqual([true, 1]);
        expect(await selected(page)).toEqual([6, 7, 8]);
        expect(await call('view.deselectKeys([6])')).toEqual([1, 1]);
        expect(await call('view.selectKeys([4, 6])')).toEqual([1, 1]);
        expect(await inView(page, 'return [view.isSelected(6), view.isSelected(4)]')).toEqual([true, false]);
        expect(await call('view.clearSelection()')).toEqual([true, 1]);
        expect(await inView(page, "return view.log.every((source) => source === 'api')")).toBe(true);
      });

    test('DATA-A07-F19 invert in exclude mode swaps; scrollToKey answers; early calls', async ({ page }) => {
      await mount(page, app, 'view.selectionOptions = { totalCount: 500 };', 'view.early = view.selectKeys([1]);');
      await expect.poll(() => selected(page)).toEqual([1]);
      await inView(page, 'return view.loadSelection()');
      expect(await inView(page, 'return view.getSelection({ flat: true })')).toEqual([1]);
      expect(await inView(page, 'return view.selectKeys([3])')).toBe(1);
      await inView(page, 'view.deselectKeys([3])');
      await inView(page, 'view.clearSelection(); view.selectEntireDataset(); view.deselectKeys([2]); view.invertSelection()');
      expect(await inView(page, 'return view.getSelectionModel()')).toMatchObject({ mode: 'include', keys: [2] });
      expect(await inView(page, 'return view.scrollToKey(8)')).toBe(true);
      expect(await inView(page, 'return view.scrollToKey(999)')).toBe(false);
    });
  });
