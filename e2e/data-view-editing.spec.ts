import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App, type Code } from './data-view-app.js';

type View = HTMLElement & {
  data: { id: number; name: string }[];
  moveItem(key: number, to: number): boolean;
  getItemByKey(key: number): { name: string } | undefined;
};

async function mount(page: Page, app: App, props: Record<string, unknown>, code: Code = 'fast'): Promise<void> {
  await openApp(page, app, code);
  await page.evaluate((props) => {
    const element = document.createElement('war-data-view');
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      data: Array.from({ length: 5 }, (_, id) => ({ id, name: `Item ${id}` })),
      ...props,
    });
    document.body.append(element);
  }, props);
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');
const order = (page: Page) =>
  page.evaluate(() => (document.querySelector('war-data-view') as View).data.map((item) => item.id));

for (const bundler of BUNDLERS) {
  test.describe(`bundled with ${bundler}, editing`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'editing');
    });

    test('F2 edits and Enter commits', async ({ page }) => {
      await mount(page, app, { editing: { editableFields: ['name'] } });
      await rows(page).nth(1).focus();
      await page.keyboard.press('F2');
      await page.locator('war-data-view [data-war-row] input').fill('Renamed');
      await page.keyboard.press('Enter');
      await expect(rows(page).nth(1)).toContainText('Renamed');
    });

    test('rows still show when the editing code cannot download', async ({ page }) => {
      await mount(page, app, { editing: { editableFields: ['name'] } }, 'fails');
      await expect(rows(page)).toHaveCount(5);
    });
  });

  test.describe(`bundled with ${bundler}, reordering`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'editing');
    });

    test('no row shows before its handle, then Alt+ArrowDown moves it', async ({ page }) => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await mount(page, app, { reorderable: true }, gate);
      await page.waitForTimeout(300);
      await expect(rows(page)).toHaveCount(0);
      release();
      await expect(page.locator('war-data-view [part="drag-handle"]')).toHaveCount(5);
      await rows(page).nth(0).focus();
      await page.keyboard.press('Alt+ArrowDown');
      expect(await order(page)).toEqual([1, 0, 2, 3, 4]);
    });

    test('dragging a handle moves the row', async ({ page }) => {
      await mount(page, app, { reorderable: true });
      const from = (await page.locator('war-data-view [part="drag-handle"]').nth(0).boundingBox())!;
      const to = (await rows(page).nth(2).boundingBox())!;
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(to.x + 40, to.y + to.height * 0.8, { steps: 8 });
      await page.mouse.up();
      expect(await order(page)).toEqual([1, 2, 0, 3, 4]);
    });

    test('moveItem called without reorderable moves once its code arrives', async ({ page }) => {
      await mount(page, app, {});
      await expect(rows(page)).toHaveCount(5);
      await page.evaluate(() => (document.querySelector('war-data-view') as View).moveItem(0, 2));
      await expect.poll(() => order(page)).toEqual([1, 2, 0, 3, 4]);
    });
  });
}
