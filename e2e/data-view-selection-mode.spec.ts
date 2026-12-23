import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

/** An app that sets `selectionMode` and nothing else about selection. */
async function mount(page: Page, app: App, mode?: string): Promise<string[]> {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url().split('/').at(-1)!));
  await openApp(page, app, 'fast');
  await page.evaluate((mode) => {
    const element = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown>;
    element.style.cssText = 'display:block;width:600px;height:500px;overflow:auto';
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
      ...(mode ? { selectionMode: mode } : {}),
    });
    document.body.append(element);
  }, mode);
  await expect(rows(page)).toHaveCount(6);
  return requested;
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');
const stops = (page: Page) => page.locator('war-data-view [data-war-row][tabindex="0"]');
const boxes = (page: Page) => page.locator('war-data-view [data-war-row] input[type="checkbox"]');
const selected = (page: Page) =>
  page.evaluate(
    () => (document.querySelector('war-data-view') as HTMLElement & { selectedKeys: number[] }).selectedKeys,
  );

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}, only selectionMode`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'selection');
    });

    for (const mode of ['single', 'multiple', 'checkbox'])
      test(`${mode}: checkboxes, click, keyboard and one tab stop`, async ({ page }) => {
        await mount(page, app, mode);
        await expect(boxes(page)).toHaveCount(mode === 'checkbox' ? 6 : 0);
        await expect(stops(page)).toHaveCount(1);

        await rows(page).nth(1).click({ position: { x: 300, y: 8 } });
        expect(await selected(page)).toEqual(mode === 'checkbox' ? [] : [1]);
        if (mode === 'checkbox') await boxes(page).nth(1).check();
        expect(await selected(page)).toEqual([1]);

        await rows(page).nth(1).focus();
        await page.keyboard.press('ArrowDown');
        await expect(rows(page).nth(2)).toBeFocused();
        await expect(stops(page)).toHaveCount(1);
        await page.keyboard.press(' ');
        expect(await selected(page)).toEqual(mode === 'checkbox' ? [1, 2] : [2]);
        await page.keyboard.press('ControlOrMeta+a');
        expect(await selected(page)).toHaveLength(mode === 'single' ? 1 : 6);
      });

    test('the default mode stays as it was and downloads no selection code', async ({ page }) => {
      const requested = await mount(page, app);
      await expect(stops(page)).toHaveCount(6);
      await expect(page.locator('war-data-view input[type="checkbox"]')).toHaveCount(0);
      expect(requested).not.toContain(app.chunk);
    });

    test('none stays off', async ({ page }) => {
      await mount(page, app, 'none');
      await expect(stops(page)).toHaveCount(6);
      await expect(boxes(page)).toHaveCount(0);
      await rows(page).nth(1).click();
      expect(await selected(page)).toEqual([]);
    });

    test('groups take checkboxes with "multiple" as with the default', async ({ page }) => {
      await openApp(page, app, 'fast');
      await page.evaluate(() => {
        const element = document.createElement('war-data-view') as HTMLElement &
          Record<string, unknown>;
        Object.assign(element, {
          keyField: 'id',
          fieldMap: { title: 'name' },
          data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}`, kind: id % 2 ? 'odd' : 'even' })),
          groupBy: 'kind',
          groupOptions: { groupSelectable: true },
          selectionMode: 'multiple',
        });
        document.body.append(element);
      });
      await page.locator('war-data-view input[part="group-checkbox"]').first().check();
      expect(await selected(page)).toHaveLength(3);
    });

    test('the first selection moves no row, and Shift+ArrowDown extends it', async ({ page }) => {
      await mount(page, app, 'multiple');
      const before = (await rows(page).nth(2).boundingBox())!.y;
      await rows(page).nth(2).click();
      await expect(page.locator('war-data-view [part="selection-summary"]')).toBeVisible();
      expect((await rows(page).nth(2).boundingBox())!.y).toBe(before);
      await page.keyboard.press('Shift+ArrowDown');
      expect(await selected(page)).toEqual([2, 3]);
    });
  });
