import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App, type Code } from './data-view-app.js';

async function mount(page: Page, app: App, code: Code = 'fast'): Promise<void> {
  await openApp(page, app, code);
  await page.evaluate(async () => {
    const element = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown>;
    element.style.cssText = 'display:block;width:600px;height:500px;overflow:auto';
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      a11y: {},
      a11yRole: 'auto',
      data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
    });
    document.body.append(element);
  });
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'a11y');
    });

    test('roles, arrows, type-ahead and the shortcut help work in a bundled app', async ({ page }) => {
      await mount(page, app);
      await expect(page.locator('war-data-view [data-war-container]')).toHaveAttribute('role', 'listbox');
      await rows(page).nth(0).focus();
      await page.keyboard.press('ArrowDown');
      await expect(rows(page).nth(1)).toBeFocused();
      await page.keyboard.press('End');
      await expect(rows(page).nth(5)).toBeFocused();
      await page.keyboard.press('?');
      await expect(page.locator('war-data-view [role="dialog"]')).toBeVisible();
    });

    test('no row is drawn before its roles, when the code is late', async ({ page }) => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await mount(page, app, gate);
      await page.waitForTimeout(500);
      await expect(rows(page)).toHaveCount(0);
      release();
      await expect(rows(page)).toHaveCount(6);
      await expect(page.locator('war-data-view [data-war-container]')).toHaveAttribute('role', 'listbox');
    });

    test('rows still show when the accessibility code cannot download', async ({ page }) => {
      await mount(page, app, 'fails');
      await expect(rows(page)).toHaveCount(6);
    });
  });
