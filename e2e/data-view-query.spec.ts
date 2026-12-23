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
      data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}`, team: id % 2 ? 'b' : 'a' })),
      ...props,
    });
    document.body.append(element);
  }, props);
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');
const EXPRESSION = { filterExpression: { field: 'team', operator: 'eq', value: 'b' } };
const FACETS = { facets: [{ field: 'team', type: 'checkbox', label: 'Team' }] };

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let query: App;
    let facets: App;
    test.beforeAll(async () => {
      query = await loadApp(bundler, 'query');
      facets = await loadApp(bundler, 'facets');
    });

    test('a filter expression filters the first draw of a bundled app', async ({ page }) => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await mount(page, query, EXPRESSION, gate);
      await page.waitForTimeout(500);
      await expect(rows(page)).toHaveCount(0);
      release();
      await expect(rows(page)).toHaveCount(3);
    });

    test('rows still show when the query code cannot download', async ({ page }) => {
      await mount(page, query, EXPRESSION, 'fails');
      await expect(rows(page)).toHaveCount(6);
    });

    test('a facet checkbox filters in a bundled app', async ({ page }) => {
      await mount(page, facets, FACETS);
      await expect(rows(page)).toHaveCount(6);
      await page.locator('war-data-view [part="facet-option"] input').first().check();
      await expect(rows(page)).toHaveCount(3);
    });

    test('rows still show when the facet code cannot download', async ({ page }) => {
      await mount(page, facets, FACETS, 'fails');
      await expect(rows(page)).toHaveCount(6);
    });
  });
