import { expect, test, type Page } from '@playwright/test';
import { createDataViewLocator } from '../packages/components/src/components/data-view/data-view-locator.js';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

async function mount(page: Page, app: App, prefix?: string): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate((prefix) => {
    const element = document.createElement('war-data-view');
    element.style.cssText = 'display:block;height:300px;overflow:auto';
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      searchable: true,
      selectionMode: 'checkbox',
      virtual: true,
      testIdPrefix: prefix,
      data: Array.from({ length: 500 }, (_, id) => ({ id, name: `Item ${id}`, price: 500 - id })),
    });
    document.body.append(element);
  }, prefix);
}

for (const bundler of BUNDLERS) {
  test.describe(`bundled with ${bundler}, page object`, () => {
    let app: App;
    test.beforeAll(async () => {
      // Bundling the app on a loaded machine outlasts the 30 s a hook gets by default.
      test.setTimeout(120_000);
      app = await loadApp(bundler, 'editing');
    });

    test('sorts, filters, selects and scrolls', async ({ page }) => {
      await mount(page, app);
      const grid = createDataViewLocator(page.locator('war-data-view'));
      await grid.waitForSettled();
      await expect(grid.row(0)).toContainText('Item 0');
      await grid.sortBy('price', 'asc');
      await expect(grid.row(499)).toBeVisible();
      await grid.selectRows([499, 498]);
      await expect(grid.row(498)).toHaveAttribute('aria-selected', 'true');
      await expect(await grid.scrollToRow(20)).toContainText('Item 20');
      await grid.filter('Item 123');
      await expect(grid.cell(123)).toContainText('Item 123');
    });

    test('keeps to its prefix', async ({ page }) => {
      await mount(page, app, 'orders');
      const grid = createDataViewLocator(page.locator('war-data-view'), { prefix: 'orders' });
      await grid.waitForSettled();
      await expect(grid.row(3)).toContainText('Item 3');
    });
  });
}
