/**
 * DATA-A07 acceptance lines that only a real browser can show, from the
 * component entry alone in minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & Record<string, unknown> & { selectedKeys: number[] };

async function mount(page: Page, app: App, props: Record<string, unknown>, options: Record<string, unknown> = {}): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(
    ({ props, options }) => {
      const view = document.createElement('war-data-view') as View;
      view.style.cssText = 'display:block;width:600px;height:400px;overflow:auto;--war-data-view-columns:3';
      Object.assign(view, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        selectionMode: 'multiple',
        selectionOptions: {
          isItemDisabled: (_: unknown, key: number) => key === 4,
          ...options,
        },
        data: Array.from({ length: 9 }, (_, id) => ({ id, name: `Item ${id}` })),
        ...props,
      });
      document.body.append(view);
    },
    { props, options },
  );
  await expect(row(page, 0)).toBeVisible();
  await page.waitForLoadState('networkidle');
}

const row = (page: Page, key: number) => page.locator(`war-data-view [data-war-row][data-key="${key}"]`);
const selected = (page: Page) =>
  page.evaluate(() => [...(document.querySelector('war-data-view') as View).selectedKeys].sort((a, b) => a - b));
const focused = (page: Page) =>
  page.evaluate(() => document.querySelector('war-data-view')!.shadowRoot!.activeElement?.getAttribute('data-key'));
const set = (page: Page, props: Record<string, unknown>) =>
  page.evaluate((props) => void Object.assign(document.querySelector('war-data-view')!, props), props);
const part = (page: Page, name: string) => page.locator(`war-data-view [part="${name}"]`);

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'selection');
    });

    test('DATA-A07-F01 none mode gives no row aria-selected', async ({ page }) => {
      await mount(page, app, { selectionMode: 'none' });
      await row(page, 1).click();
      await expect(page.locator('war-data-view [aria-selected]')).toHaveCount(0);
      expect(await selected(page)).toEqual([]);
    });

    test('DATA-A07-F03 on macOS Cmd toggles and Ctrl does not; each toggle moves the anchor', async ({ page }) => {
      await page.addInitScript(() => Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' }));
      await mount(page, app, {});
      await row(page, 1).click();
      await row(page, 3).dispatchEvent('click', { metaKey: true });
      expect(await selected(page)).toEqual([1, 3]);
      await row(page, 6).dispatchEvent('click', { ctrlKey: true });
      expect(await selected(page)).toEqual([6]);
      await row(page, 7).dispatchEvent('click', { metaKey: true });
      await row(page, 8).click({ modifiers: ['Shift'] });
      expect(await selected(page)).toEqual([7, 8]);
    });

    test('DATA-A07-F10 a non-selectable item activates but is never selected', async ({ page }) => {
      await mount(page, app, {});
      await page.evaluate(() =>
        Object.assign(document.querySelector('war-data-view')!, {
          selectionOptions: { activationTrigger: 'double-click', isItemSelectable: (_: unknown, key: number) => key !== 2 },
        }),
      );
      const activated = page.evaluate(
        () => new Promise((done) => document.querySelector('war-data-view')!.addEventListener('war-item-activate', done, { once: true })).then(() => true),
      );
      await row(page, 2).dblclick();
      expect(await activated).toBe(true);
      expect(await selected(page)).toEqual([]);
    });

    test('DATA-A07-F16 F20 the bar counts the whole dataset; a limit renames the header', async ({ page }) => {
      await mount(page, app, { selectionMode: 'checkbox' }, { totalCount: 500, bulkActions: [{ id: 'a', label: 'Assign' }] });
      await part(page, 'select-all-checkbox').click();
      await page.getByRole('button', { name: 'Select all 500' }).click();
      await expect(part(page, 'bulk-bar')).toContainText('500 selected');
      await set(page, { selectionOptions: { maxSelection: 4 } });
      await expect(page.getByRole('checkbox', { name: 'Select first 4' })).toBeVisible();
    });

    test('DATA-A07-F04 Shift+ArrowDown extends by one and moves focus', async ({ page }) => {
      await mount(page, app, {});
      await row(page, 1).click();
      await page.keyboard.press('Shift+ArrowDown');
      expect(await selected(page)).toEqual([1, 2]);
      expect(await focused(page)).toBe('2');
    });

    test('DATA-A07-F05 checkbox names, shift range and hover overlay', async ({ page }) => {
      await mount(page, app, { selectionMode: 'checkbox' }, { checkboxPosition: 'overlay-on-hover' });
      const check = (key: number) => row(page, key).getByRole('checkbox', { name: `Select Item ${key}` });
      await page.mouse.move(790, 590);
      await expect(check(2)).toHaveCSS('opacity', '0');
      await row(page, 2).hover();
      await expect(check(2)).toHaveCSS('opacity', '1');
      await check(1).click();
      await check(3).click({ modifiers: ['Shift'] });
      expect(await selected(page)).toEqual([1, 2, 3]);
      await page.mouse.move(790, 590);
      await expect(check(8)).toHaveCSS('opacity', '1');
    });

    test('DATA-A07-F06 the header says mixed for a partial page', async ({ page }) => {
      await mount(page, app, { selectionMode: 'checkbox' });
      const header = part(page, 'select-all-checkbox');
      await row(page, 1).getByRole('checkbox').click();
      await expect(header).toHaveAttribute('aria-checked', 'mixed');
      await header.click();
      await expect(header).toHaveAttribute('aria-checked', 'true');
    });

    test('DATA-A07-F07 a new filter resets the whole-dataset selection', async ({ page }) => {
      await mount(page, app, { selectionMode: 'checkbox' }, { totalCount: 500 });
      await part(page, 'select-all-checkbox').click();
      await page.getByRole('button', { name: 'Select all 500' }).click();
      await expect(part(page, 'selection-summary')).toContainText('500 selected');
      await page.evaluate(() =>
        Object.assign(document.querySelector('war-data-view')!, { filter: (item: { id: number }) => item.id < 5 }),
      );
      await expect(part(page, 'selection-summary')).toHaveCount(0);
      expect(await selected(page)).toEqual([]);
    });

    test('DATA-A07-F09 sorting keeps the selected set', async ({ page }) => {
      await mount(page, app, {});
      await row(page, 2).click();
      await row(page, 5).click({ modifiers: ['ControlOrMeta'] });
      await set(page, { sortDescriptors: [{ field: 'id', direction: 'desc' }] });
      await expect(page.locator('war-data-view [data-war-row]').first()).toHaveAttribute('data-key', '8');
      expect(await selected(page)).toEqual([2, 5]);
    });

    test('DATA-A07-F10 disabled rows say so', async ({ page }) => {
      await mount(page, app, {});
      await expect(row(page, 4)).toHaveAttribute('aria-disabled', 'true');
    });

    test('DATA-A07-F11 ArrowDown in a grid moves to the item below', async ({ page }) => {
      await mount(page, app, { layout: 'grid' });
      await row(page, 0).click();
      await page.keyboard.press('ArrowDown');
      expect(await focused(page)).toBe('3');
    });

    test('DATA-A07-F16 the bar counts hidden selected items', async ({ page }) => {
      await mount(page, app, {}, { bulkActions: [{ id: 'a', label: 'Assign' }] });
      await row(page, 1).click();
      await row(page, 7).click({ modifiers: ['ControlOrMeta'] });
      await page.evaluate(() =>
        Object.assign(document.querySelector('war-data-view')!, { filter: (item: { id: number }) => item.id < 5 }),
      );
      await expect(part(page, 'bulk-bar')).toContainText('2 selected');
    });

    test('DATA-A07-F17 reported progress is determinate', async ({ page }) => {
      await mount(page, app, {});
      await page.evaluate(() =>
        Object.assign(document.querySelector('war-data-view')!, {
          selectionOptions: {
            bulkActions: [{ id: 'x', label: 'Archive' }],
            onBulkAction: (_: unknown, __: unknown, context: { reportProgress(value: number): void }) => {
              context.reportProgress(0.4);
              return new Promise(() => {});
            },
          },
        }),
      );
      await row(page, 1).click();
      await page.getByRole('button', { name: 'Archive' }).click();
      await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
    });

    test('DATA-A07-F18 keyboard menu at the item, Escape returns focus', async ({ page }) => {
      await mount(page, app, {}, { contextMenuItems: [{ id: 'move', label: 'Move' }] });
      await row(page, 2).click();
      await page.keyboard.press('Shift+F10');
      const menu = page.getByRole('menu');
      await expect(menu).toBeVisible();
      const item = (await row(page, 2).boundingBox())!;
      const box = (await menu.boundingBox())!;
      expect(Math.abs(box.x - item.x)).toBeLessThan(item.width);
      expect(Math.abs(box.y - (item.y + item.height))).toBeLessThan(item.height);
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      expect(await focused(page)).toBe('2');
      const prevented = await page.evaluate(() => {
        const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true });
        document.querySelector('war-data-view')!.dispatchEvent(event);
        return event.defaultPrevented;
      });
      expect(prevented).toBe(false);
    });

    test('DATA-A07-F21 a long URL warns and is not written', async ({ page }) => {
      await mount(page, app, {}, { selectionPersistence: 'url', urlMaxLength: 10 });
      const warned = page.evaluate(
        () => new Promise((done) => document.querySelector('war-data-view')!.addEventListener('war-selection-persist-warning', done, { once: true })).then(() => true),
      );
      await row(page, 1).click();
      expect(await warned).toBe(true);
      expect(page.url()).not.toContain('war-selection');
    });
  });
