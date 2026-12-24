import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App, type Code } from './data-view-app.js';

type View = HTMLElement & {
  selectedKeys: number[];
  selectKeys(keys: number[]): number;
  selectWhere(match: (item: { id: number }) => boolean): number;
  scrollToKey(key: number): Promise<boolean>;
};

const PAYLOAD = '<p onclick="x()">Hi <em>there</em></p><script>window.hacked=1</script>';

async function mount(page: Page, app: App, kind: 'html' | 'plain' | 'paged', code: Code = 'fast'): Promise<void> {
  await openApp(page, app, code);
  await page.evaluate(
    ([kind, payload]) => {
      const element = document.createElement('war-data-view');
      Object.assign(element, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        data: Array.from({ length: 10 }, (_, id) => ({ id, name: `Item ${id}`, body: payload })),
        ...(kind === 'paged' ? { paging: { mode: 'pager', pageSize: 3 } } : {}),
        ...(kind === 'html'
          ? {
              itemTemplate: (item: { body: string }, _index: number, context: { html(markup: string): unknown }) =>
                context.html(item.body),
            }
          : {}),
      });
      document.body.append(element);
    },
    [kind, PAYLOAD] as const,
  );
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');

for (const bundler of BUNDLERS) {
  test.describe(`bundled with ${bundler}, template html`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'html');
    });

    test('context.html keeps the markup and strips what runs', async ({ page }) => {
      await mount(page, app, 'html');
      await expect(rows(page).first().locator('em')).toHaveText('there');
      await expect(page.locator('war-data-view [onclick], war-data-view [data-war-row] script')).toHaveCount(0);
      expect(await page.evaluate(() => (window as unknown as { hacked?: number }).hacked)).toBeUndefined();
    });

    test('the markup stays text when the sanitizer cannot download', async ({ page }) => {
      await mount(page, app, 'html', 'fails');
      await expect(rows(page).first()).toContainText('<em>there</em>');
      await expect(rows(page).first().locator('em')).toHaveCount(0);
    });
  });

  test.describe(`bundled with ${bundler}, selection methods`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'selection');
    });

    test('a first call is applied when its code arrives, later calls answer', async ({ page }) => {
      await mount(page, app, 'plain');
      await expect(rows(page)).toHaveCount(10);
      const view = () => page.evaluate(() => (document.querySelector('war-data-view') as View).selectedKeys);
      await page.evaluate(() => (document.querySelector('war-data-view') as View).selectKeys([1, 2]));
      await expect.poll(view).toEqual([1, 2]);
      expect(
        await page.evaluate(() => (document.querySelector('war-data-view') as View).selectWhere((item) => item.id > 7)),
      ).toBe(2);
    });
  });

  test.describe(`bundled with ${bundler}, scrollToKey`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'paging');
    });

    test('turns to the page that holds the key, and says false for a missing one', async ({ page }) => {
      await mount(page, app, 'paged');
      await expect(rows(page)).toHaveCount(3);
      const go = (key: number) =>
        page.evaluate((key) => (document.querySelector('war-data-view') as View).scrollToKey(key), key);
      expect(await go(7)).toBe(true);
      await expect(rows(page).first()).toContainText('Item 6');
      await page.evaluate(() =>
        (document.querySelector('war-data-view') as unknown as { scrollToItemKey(key: number): Promise<void> }).scrollToItemKey(1),
      );
      await expect(rows(page).first()).toContainText('Item 0');
      expect(await go(99)).toBe(false);
    });
  });
}
