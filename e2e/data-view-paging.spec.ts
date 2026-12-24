import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App, type Code } from './data-view-app.js';

type Kind = 'pager' | 'loadMore' | 'cursor' | 'both' | 'server' | 'scroll';

async function mount(page: Page, app: App, kind: Kind, code: Code = 'fast'): Promise<void> {
  await openApp(page, app, code);
  await page.evaluate((kind) => {
    const items = (from: number, count: number) =>
      Array.from({ length: count }, (_, i) => ({ id: from + i, name: `Item ${from + i}` }));
    const element = document.createElement('war-data-view');
    element.style.cssText = 'display:block;height:300px;overflow:auto';
    const props: Record<string, unknown> = { keyField: 'id', fieldMap: { title: 'name' } };
    if (kind === 'pager') Object.assign(props, { data: items(0, 10), paging: { mode: 'pager', pageSize: 3 } });
    if (kind === 'loadMore') {
      const load = ({ offset = 0 }: { offset?: number }) =>
        Promise.resolve({ items: items(offset, 3), total: 9 });
      props.paging = { mode: 'loadMore', batchSize: 3, load };
    }
    if (kind === 'server') {
      const load = ({ page }: { page: number }) =>
        Promise.resolve({ items: items((page - 1) * 3, 3), total: 9 });
      props.paging = { pageSize: 3, load };
    }
    if (kind === 'cursor' || kind === 'both') {
      const loadCursor = ({ cursor, direction }: { cursor?: number; direction: string }) => {
        const back = direction === 'backward';
        const from = cursor ?? 100;
        const list = items(back ? from - 20 : from, 20);
        return Promise.resolve({
          items: list,
          nextCursor: (back ? from : from + 20) as number,
          previousCursor: (back ? from - 20 : from) as number,
        });
      };
      props.paging = {
        mode: 'infinite',
        limit: 20,
        loadCursor,
        ...(kind === 'both' ? { direction: 'both' } : {}),
      };
    }
    if (kind === 'scroll') props.data = items(0, 200);
    Object.assign(element, props);
    document.body.append(element);
  }, kind);
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');
const call = (page: Page, method: string, ...args: unknown[]) =>
  page.evaluate(
    ([method, args]) => {
      const element = document.querySelector('war-data-view') as unknown as Record<string, (...a: unknown[]) => unknown>;
      void element[method as string]!(...(args as unknown[]));
    },
    [method, args] as const,
  );

for (const bundler of BUNDLERS) {
  test.describe(`bundled with ${bundler}, paging`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'paging');
    });

    test('the first draw waits for the pager, then pages move', async ({ page }) => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await mount(page, app, 'pager', gate);
      await page.waitForTimeout(300);
      await expect(rows(page)).toHaveCount(0);
      release();
      await expect(rows(page)).toHaveCount(3);
      await call(page, 'goToPagerPage', 2);
      await expect(rows(page).first()).toContainText('Item 3');
    });

    test('rows still show when the paging code cannot download', async ({ page }) => {
      await mount(page, app, 'pager', 'fails');
      await expect(rows(page)).toHaveCount(10);
    });

    test('load more appends a batch', async ({ page }) => {
      await mount(page, app, 'loadMore');
      await expect(rows(page)).toHaveCount(3);
      await page.locator('war-data-view [part="load-more"] button').click();
      await expect(rows(page)).toHaveCount(6);
    });

    test('server pages are asked for one at a time', async ({ page }) => {
      await mount(page, app, 'server');
      await expect(rows(page).first()).toContainText('Item 0');
      await call(page, 'goToPagerPage', 3);
      await expect(rows(page).first()).toContainText('Item 6');
    });

    test('a cursor list loads the next batch at its end', async ({ page }) => {
      await mount(page, app, 'cursor');
      await expect(rows(page).first()).toContainText('Item 100');
      await page.evaluate(() => {
        const element = document.querySelector('war-data-view')!;
        element.scrollTop = element.scrollHeight;
      });
      await expect(page.locator('war-data-view [data-war-row]', { hasText: 'Item 120' })).toHaveCount(1);
    });

    test('a two-way list loads what comes before', async ({ page }) => {
      await mount(page, app, 'both');
      await expect(page.locator('war-data-view [data-war-row]', { hasText: 'Item 99' })).toHaveCount(1);
    });

    test('scrollToItemKey called first loads the code and scrolls', async ({ page }) => {
      await mount(page, app, 'scroll');
      await expect(rows(page).first()).toBeVisible();
      await call(page, 'scrollToItemKey', 150, { align: 'start' });
      await expect
        .poll(() => page.evaluate(() => document.querySelector('war-data-view')!.scrollTop))
        .toBeGreaterThan(1000);
    });

    test('the scroll position comes back to a new list', async ({ page }) => {
      await openApp(page, app, 'fast');
      const show = () =>
        page.evaluate(() => {
          document.body.replaceChildren();
          const element = document.createElement('war-data-view');
          element.style.cssText = 'display:block;height:300px;overflow:auto';
          Object.assign(element, {
            keyField: 'id',
            fieldMap: { title: 'name' },
            data: Array.from({ length: 200 }, (_, id) => ({ id, name: `Item ${id}` })),
            scrollRestoration: { enabled: true, storageKey: 'spec', storage: 'session' },
          });
          document.body.append(element);
        });
      const top = () => page.evaluate(() => document.querySelector('war-data-view')!.scrollTop);
      await show();
      await expect(rows(page)).toHaveCount(200);
      await page.waitForTimeout(500);
      await page.evaluate(() => {
        document.querySelector('war-data-view')!.scrollTop = 2000;
      });
      await page.waitForTimeout(500);
      await show();
      await expect.poll(top).toBeGreaterThan(1900);
    });
  });
}
