import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & { openEditor(key: number): boolean; data: { id: number }[] };

async function mount(page: Page, app: App, props: Record<string, unknown>, style = ''): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(
    ([props, style]) => {
      const element = document.createElement('war-data-view');
      element.style.cssText = style as string;
      Object.assign(element, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        data: Array.from({ length: 200 }, (_, id) => ({ id, name: `Item ${id}` })),
        ...(props as Record<string, unknown>),
      });
      document.body.append(element);
    },
    [props, style] as const,
  );
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');

for (const bundler of BUNDLERS) {
  test.describe(`bundled with ${bundler}, editing names`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'editing');
    });

    test('a popup sits over the list and its backdrop cancels', async ({ page }) => {
      await mount(page, app, {
        editing: { editMode: 'popup', editableFields: ['name'], popupEditorOptions: { closeOnBackdrop: true } },
      });
      await expect(rows(page).first()).toBeVisible();
      await page.evaluate(() => (document.querySelector('war-data-view') as View).openEditor(1));
      const dialog = page.locator('war-data-view [role="dialog"]');
      await expect(dialog).toBeInViewport();
      await page.mouse.click(5, 5);
      await expect(dialog).toHaveCount(0);
    });

    test('dragging near the edge scrolls the inner list, not the page', async ({ page }) => {
      await mount(page, app, { reorderable: true }, 'display:block;height:300px;overflow:auto');
      await page.evaluate(() => (document.body.style.height = '3000px'));
      const handle = (await page.locator('war-data-view [part="drag-handle"]').first().boundingBox())!;
      const view = (await page.locator('war-data-view').boundingBox())!;
      await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
      await page.mouse.down();
      await page.mouse.move(handle.x + 40, view.y + view.height - 4, { steps: 10 });
      await expect
        .poll(() => page.evaluate(() => document.querySelector('war-data-view')!.scrollTop))
        .toBeGreaterThan(300);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await page.mouse.up();
    });

    test('a move to another view emits item-transfer', async ({ page }) => {
      await openApp(page, app, 'fast');
      await page.evaluate(() => {
        for (const [name, from] of [['a', 0], ['b', 10]] as const) {
          const element = document.createElement('war-data-view');
          Object.assign(element, {
            id: name,
            keyField: 'id',
            fieldMap: { title: 'name' },
            data: [{ id: from, name: `Item ${from}` }],
            reorderable: true,
            reorderOptions: { dragGroup: 'g' },
          });
          element.addEventListener('war-item-transfer', () => (document.title = `moved from ${name}`));
          document.body.append(element);
        }
      });
      await expect(page.locator('#b [data-war-row]')).toHaveCount(1);
      await page.locator('#a [data-war-row]').focus();
      await page.keyboard.press('m');
      await expect(page.locator('#b [data-war-row]')).toHaveCount(2);
      await expect(page).toHaveTitle('moved from a');
    });
  });
}
