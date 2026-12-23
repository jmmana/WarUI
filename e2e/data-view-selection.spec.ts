import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App, type Code } from './data-view-app.js';

async function mount(page: Page, app: App, props: Record<string, unknown>, code: Code = 'fast'): Promise<void> {
  await openApp(page, app, code);
  await page.evaluate(async (props) => {
    const element = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown>;
    element.style.cssText = 'display:block;width:600px;height:500px;overflow:auto';
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
      ...props,
    });
    document.body.append(element);
  }, props);
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');
const selected = (page: Page) =>
  page.evaluate(
    () => (document.querySelector('war-data-view') as HTMLElement & { selectedKeys: number[] }).selectedKeys,
  );

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'selection');
    });

    test('click, modifiers and the keyboard select in a bundled app', async ({ page }) => {
      await mount(page, app, { selectionOptions: {} });
      await rows(page).nth(1).click();
      expect(await selected(page)).toEqual([1]);
      await rows(page).nth(3).click({ modifiers: ['Shift'] });
      expect(await selected(page)).toEqual([1, 2, 3]);
      await page.keyboard.press('Escape');
      expect(await selected(page)).toEqual([]);
      await rows(page).nth(0).focus();
      await page.keyboard.press('ArrowDown');
      await expect(rows(page).nth(1)).toBeFocused();
      await expect(rows(page).nth(1)).toHaveAttribute('tabindex', '0');
      await page.keyboard.press(' ');
      expect(await selected(page)).toEqual([1]);
      await page.keyboard.press('ControlOrMeta+a');
      expect(await selected(page)).toHaveLength(6);
    });

    test('a checkbox list shows no control before its code arrives', async ({ page }) => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await mount(page, app, { selectionMode: 'checkbox', selectionOptions: {} }, gate);
      await page.waitForTimeout(500);
      await expect(rows(page)).toHaveCount(0);
      await expect(page.locator('war-data-view input[type="checkbox"]')).toHaveCount(0);
      release();
      await expect(rows(page)).toHaveCount(6);
      await page.locator('war-data-view [data-war-row] input[type="checkbox"]').nth(2).check();
      expect(await selected(page)).toEqual([2]);
    });

    test('rows still show when the selection code cannot download', async ({ page }) => {
      await mount(page, app, { selectionMode: 'checkbox', selectionOptions: {} }, 'fails');
      await expect(rows(page)).toHaveCount(6);
      await expect(page.locator('war-data-view input[type="checkbox"]')).toHaveCount(0);
    });
  });
