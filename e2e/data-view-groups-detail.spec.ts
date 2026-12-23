import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app';

type Element = HTMLElement & Record<string, unknown>;

/** Mounts a list with `height` pixels; `extra` builds the properties that hold functions. */
async function mount(page: Page, props: Record<string, unknown>, extra = ''): Promise<void> {
  await page.evaluate(
    ({ props, extra }) => {
      const view = document.createElement('war-data-view') as Element;
      view.style.cssText = 'display:block;width:600px;height:300px;overflow:auto';
      Object.assign(view, { keyField: 'id' }, props, extra ? new Function(`return (${extra})`)() : {});
      document.body.append(view);
    },
    { props, extra },
  );
}

const view = (page: Page, selector: string) => page.locator(`war-data-view ${selector}`);
const rows = (page: Page) => view(page, '[data-war-row]');
const rowTop = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const host = document.querySelector('war-data-view')!;
    const found = host.shadowRoot!.querySelector(selector)!;
    return found.getBoundingClientRect().top - host.getBoundingClientRect().top;
  }, selector);
const people = Array.from({ length: 30 }, (_, id) => ({ id, team: 'ABCDE'[Math.floor(id / 6)] }));

for (const bundler of BUNDLERS)
  test.describe(`war-data-view groups and detail, ${bundler} build`, () => {
    let app: App;
    let errors: string[];
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'local-groups');
    });
    test.beforeEach(async ({ page }) => {
      errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error' && !message.text().includes('404')) errors.push(message.text());
      });
      await openApp(page, app, 'fast');
    });
    test.afterEach(() => expect(errors).toEqual([]));

    test('F06 restores the collapsed groups on the next mount', async ({ page }) => {
      const props = { data: people, groupBy: 'team', groupOptions: { expansionPersistence: { storage: 'local', key: 'e2e' } } };
      await mount(page, props);
      await view(page, '[part="group-header"][data-key="A"] button').click();
      await expect.poll(() => page.evaluate(() => localStorage.getItem('e2e'))).toContain('"A"');
      await page.evaluate(() => document.querySelector('war-data-view')!.remove());
      await mount(page, props);
      await expect(view(page, '[data-key="A"] button')).toHaveAttribute('aria-expanded', 'false');
      await expect(rows(page)).toHaveCount(24);
    });

    test('F12 groups and ungroups from the panel', async ({ page }) => {
      await mount(page, { data: people, groupOptions: { groupPanel: true, groupableFields: [{ field: 'team' }] } });
      await view(page, '[part="group-add"]').selectOption('team');
      await expect(view(page, '[part="group-header"]')).toHaveCount(5);
      await view(page, 'button[aria-label="Remove team"]').click();
      await expect(view(page, '[part="group-header"]')).toHaveCount(0);
    });

    test('F13 jumps to a letter and marks the one in view', async ({ page }) => {
      await mount(page, { data: people, groupBy: 'team', groupOptions: { indexBar: true } });
      const letter = (name: string) => view(page, `[part="index-letter"]:text-is("${name}")`);
      await expect(letter('A')).toHaveAttribute('aria-current', 'true');
      await letter('D').click();
      await expect.poll(() => rowTop(page, '[part="group-header"][data-key="D"]')).toBeLessThan(5);
      await expect(letter('D')).toHaveAttribute('aria-current', 'true');
    });

    test('F15 opens a tree and reveals a deep item', async ({ page }) => {
      const data = [{ id: 'src' }, { id: 'app', parent: 'src' }, { id: 'main', parent: 'app' }];
      await mount(page, { data, treeData: { idField: 'id', parentIdField: 'parent' } });
      await expect(rows(page)).toHaveCount(1);
      await page.evaluate(() => (document.querySelector('war-data-view') as Element & { expandToItem(key: string): void }).expandToItem('main'));
      await expect(rows(page)).toHaveCount(3);
    });

    test('F16 loads children when a node opens', async ({ page }) => {
      await mount(
        page,
        { data: [{ id: 'm', lead: true }] },
        `{ treeData: { idField: 'id', parentIdField: 'parent', hasChildrenField: 'lead', loadChildren: async () => [{ id: 'kid' }] } }`,
      );
      await view(page, '[part="tree-toggle"]').click();
      await expect(rows(page)).toHaveCount(2);
    });

    test('F17 shows and hides a detail panel', async ({ page }) => {
      await mount(page, { data: people, detail: {} }, `{ detail: { template: () => 'more' } }`);
      const toggle = view(page, '[part="detail-toggle"]').first();
      await toggle.click();
      await expect(view(page, '[part="detail"]')).toBeVisible();
      await toggle.click();
      await expect(view(page, '[part="detail"]')).toBeHidden();
    });

    test('F18 asks the server for headers, then for one open group', async ({ page }) => {
      await mount(
        page,
        {},
        `{ groupDataSource: {
          getGroups: async () => [{ key: 'api', count: 1000000 }],
          getGroupItems: async (path, { offset }) => [{ id: offset }, { id: offset + 1 }],
        } }`,
      );
      const header = view(page, '[part="group-header"] button');
      await expect(header).toContainText('1,000,000');
      await expect(rows(page)).toHaveCount(0);
      await header.click();
      await expect(rows(page)).toHaveCount(2);
      await view(page, '[part="group-more"]').click();
      await expect(rows(page)).toHaveCount(4);
    });

    test('F19 keeps only a window of 100,000 grouped rows', async ({ page }) => {
      const data = Array.from({ length: 100_000 }, (_, id) => ({ id, hub: id < 50_000 ? 'north' : 'south' }));
      // Firefox takes several seconds to take in 100,000 rows on a busy machine.
      test.slow();
      await mount(page, { data, groupBy: 'hub', virtualize: { overscan: 3 } });
      await expect(rows(page).first()).toBeVisible({ timeout: 30_000 });
      expect(await rows(page).count()).toBeLessThan(30);
      await expect(view(page, '[role="grid"]')).toHaveAttribute('aria-rowcount', '100002');
      await page.evaluate(() => (document.querySelector('war-data-view') as Element & { scrollToGroupItem(key: number): void }).scrollToGroupItem(70_000));
      await expect(view(page, '[data-war-row][data-key="70000"]')).toBeVisible();
      expect(await rows(page).count()).toBeLessThan(30);
    });

    test('F22 exports the groups of a list', async ({ page }) => {
      await mount(page, { data: people, groupBy: 'team' });
      await expect(view(page, '[part="group-header"]')).toHaveCount(5);
      const csv = await page.evaluate(() =>
        (document.querySelector('war-data-view') as Element & { exportGroupedView(options: object): string }).exportGroupedView({ format: 'csv' }),
      );
      expect(csv).toContain('0,group,A,6');
    });

    test('F22 exports every page of server groups and announces it', async ({ page }) => {
      await mount(
        page,
        { groupPageSize: 2 },
        `{ groupDataSource: {
          getGroups: async () => [{ key: 'api', count: 5 }],
          getGroupItems: async (path, { offset, limit }) => Array.from({ length: Math.min(limit, 5 - offset) }, (item, i) => ({ id: offset + i })),
        } }`,
      );
      await expect(view(page, '[part="group-header"]')).toHaveCount(1);
      const csv = await page.evaluate(() =>
        (document.querySelector('war-data-view') as Element & { exportAllGroups(options: object): Promise<string> }).exportAllGroups({ format: 'csv' }),
      );
      expect(csv.split('\r\n')).toHaveLength(7);
      await expect(view(page, '[role="status"][aria-live="polite"]')).toContainText('Export ready: 5 rows');
    });
  });
