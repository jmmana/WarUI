/** The data view in production bundles of esbuild and Vite: what loads later, its parts and events. */
import { expect, test } from '@playwright/test';
import { BUNDLERS, openDataView } from './fixtures/bundled-data-view.js';

for (const [bundler, load] of BUNDLERS)
  test.describe(`${bundler} production bundle`, () => {
    let files: Map<string, string>;
    test.beforeAll(async () => {
      files = await load();
    });

    test('feature styles and the URL writer arrive with their features', async ({ page }) => {
      const errors = await openDataView(page, files);
      await page.evaluate(() => {
        const view = document.createElement('war-data-view') as HTMLElement &
          Record<string, unknown> & { setQueryState(state: object): void };
        Object.assign(view, {
          keyField: 'id',
          fieldMap: { title: 'name' },
          mediaField: 'image',
          groupBy: 'team',
          stickyGroupHeaders: true,
          urlSync: { enabled: true, mode: 'replace' },
          facets: [{ field: 'price', type: 'range', showHistogram: true }],
          data: Array.from({ length: 6 }, (_, id) => ({
            id,
            name: `Item ${id}`,
            team: id % 2 ? 'b' : 'a',
            price: id,
            image: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
          })),
        });
        view.setQueryState({ v: 1, sort: [], search: 'Item', scope: '', facets: {} });
        document.body.replaceChildren(view);
      });
      const view = page.locator('war-data-view');
      await expect(view.locator('[part="media"]').first()).toHaveCSS('position', 'relative');
      await expect(view.locator('[part="group-header"]').first()).toHaveCSS('position', 'sticky');
      await expect(view.locator('[part="facet-bar"]').first()).toHaveCSS('flex-grow', '1');
      await expect(page).toHaveURL(/dv\..*Item/);
      expect(errors).toEqual([]);
    });

    test('an aligned scroll of a virtual grid lands on the item', async ({ page }) => {
      const errors = await openDataView(page, files);
      await page.evaluate(async () => {
        const view = document.createElement('war-data-view') as HTMLElement &
          Record<string, unknown> & {
            updateComplete: Promise<unknown>;
            scrollToItemKey(key: number): Promise<boolean>;
          };
        view.style.cssText = 'display:block;width:600px;height:300px;overflow:auto';
        view.setAttribute('layout', 'grid');
        Object.assign(view, {
          keyField: 'id',
          fieldMap: { title: 'name' },
          virtual: true,
          data: Array.from({ length: 900 }, (_, id) => ({ id, name: `Item ${id}` })),
        });
        document.body.replaceChildren(view);
        await view.updateComplete;
        await view.scrollToItemKey(700);
      });
      await expect(page.locator('war-data-view [data-war-row][data-key="700"]')).toBeInViewport();
      expect(errors).toEqual([]);
    });

    test('rows, cells and headers have their parts, and a click reports in order', async ({ page }) => {
      const errors = await openDataView(page, files);
      await page.evaluate(() => {
        const view = document.createElement('war-data-view') as HTMLElement &
          Record<string, unknown>;
        Object.assign(view, {
          keyField: 'id',
          layout: 'table',
          rowColumns: [{ field: 'id', header: 'Id' }, { field: 'name', header: 'Name' }],
          selectionMode: 'multiple',
          data: [{ id: 1, name: 'Fig' }, { id: 2, name: 'Pear' }],
        });
        const seen: string[] = [];
        (window as unknown as { seen: string[] }).seen = seen;
        for (const name of ['war-selection-change', 'war-item-click'])
          view.addEventListener(name, () => seen.push(name));
        document.body.replaceChildren(view);
      });
      const view = page.locator('war-data-view');
      await expect(view.locator('[part="header-cell"]')).toHaveCount(2);
      await expect(view.locator('[part="row"]')).toHaveCount(2);
      await expect(view.locator('[part="cell"]').nth(3)).toBeVisible();
      await view.locator('[part="row"]').nth(1).click();
      await expect
        .poll(() => page.evaluate(() => (window as unknown as { seen: string[] }).seen))
        .toEqual(['war-selection-change', 'war-item-click']);
      expect(errors).toEqual([]);
    });
  });
