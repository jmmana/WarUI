/**
 * DATA-A12 F17 to F20 from the component entry in minified esbuild and Vite
 * builds, without console errors.
 */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

type View = HTMLElement & Record<string, any>;

/** A view on a bus that records every topic; the bus is the public interface. */
async function mount(page: Page, app: App, options: Record<string, unknown> = {}): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => entry.type() === 'error' && errors.push(entry.text()));
  await openApp(page, app, 'fast');
  await page.evaluate((options) => {
    const handlers = new Map<string, Set<(payload: unknown) => void>>();
    const said: [string, any][] = [];
    const bus = {
      said,
      publish(topic: string, payload: unknown) {
        said.push([topic, payload]);
        for (const handler of handlers.get(topic) ?? []) handler(payload);
      },
      subscribe(topic: string, handler: (payload: unknown) => void) {
        const set = handlers.get(topic) ?? new Set();
        handlers.set(topic, set.add(handler));
        return () => set.delete(handler);
      },
    };
    const view = document.createElement('war-data-view') as View;
    Object.assign(view, {
      id: 'tickets',
      keyField: 'id',
      layout: 'table',
      selectionMode: 'multiple',
      rowColumns: [{ field: 'id' }, { field: 'name' }, { field: 'team' }],
      data: [
        { id: 1, name: 'Ada', team: 'a', score: 2 },
        { id: 2, name: 'Bob', team: null, score: 5 },
        { id: 3, name: 'Cyd', team: 'a', score: 4 },
      ],
      stateOptions: { bus: { bus, ...options } },
    });
    const outside = document.createElement('button');
    outside.textContent = 'outside';
    document.body.append(outside, view);
    (window as any).bus = bus;
  }, options);
  await expect(page.locator('war-data-view [data-war-row]').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  return errors;
}

const publish = (page: Page, topic: string, payload: unknown) =>
  page.evaluate(([topic, payload]) => (window as any).bus.publish(topic, payload), [topic, payload] as const);

const last = (page: Page, topic: string) =>
  page.evaluate(
    (topic) => ((window as any).bus.said as [string, any][]).filter(([name]) => name === topic).at(-1)?.[1],
    topic,
  );

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');

for (const bundler of BUNDLERS)
  test.describe(`bundled with ${bundler}`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'state');
    });

    test('DATA-A12-F17 commands are checked, select rows and stay on their channel', async ({ page }) => {
      const errors = await mount(page, app, { busChannel: 'one' });
      await publish(page, 'one/cmd:setFilter', { value: 1 });
      await expect.poll(() => last(page, 'one/view:error')).toMatchObject({ topic: 'cmd:setFilter' });
      await publish(page, 'two/cmd:select', { keys: [1] });
      await publish(page, 'one/cmd:select', { keys: [2] });
      await expect.poll(() => last(page, 'one/view:selectionChanged')).toEqual({ keys: [2] });
      await page.evaluate(() => document.querySelector('war-data-view')!.remove());
      await publish(page, 'one/cmd:setFilter', { value: 1 });
      expect(await page.evaluate(() => (window as any).bus.said.filter(([n]: [string]) => n === 'one/view:error').length)).toBe(1);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F18 an outside query filters, counts and marks', async ({ page }) => {
      const errors = await mount(page, app, { quickFilter: { fields: ['name'], highlightMatches: true, debounceMs: 50 } });
      await publish(page, 'cmd:setQuickFilter', { text: 'ad' });
      await expect(rows(page)).toHaveCount(1);
      await expect.poll(() => last(page, 'view:resultCount')).toEqual({ count: 1 });
      await expect(page.locator('war-data-view mark')).toHaveText('Ad');
      await publish(page, 'cmd:setQuickFilter', '');
      await expect(rows(page)).toHaveCount(3);
      await expect(page.locator('war-data-view mark')).toHaveCount(0);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F19 groups add up and a chart filter goes and comes back', async ({ page }) => {
      const aggregatesRequest = { groupBy: 'team', measures: [{ field: 'score', op: 'sum' }] };
      const errors = await mount(page, app, { aggregatesRequest });
      await expect.poll(() => last(page, 'view:aggregates')).toMatchObject({
        groups: [{ group: 'a', 'sum:score': 6 }, { group: null, 'sum:score': 5 }],
        partial: false,
      });
      await publish(page, 'cmd:setFilter', { field: 'team', value: null, origin: 'chart' });
      await expect(rows(page)).toHaveCount(1);
      await expect.poll(() => last(page, 'view:aggregates')).toMatchObject({ filterOrigin: 'chart' });
      await publish(page, 'cmd:clearFilter', { origin: 'chart' });
      await expect(rows(page)).toHaveCount(3);
      expect(errors).toEqual([]);
    });

    test('DATA-A12-F20 the panel follows the focus and navigates without taking it', async ({ page }) => {
      const errors = await mount(page, app, { keepFocus: true, detailSyncDebounceMs: 30 });
      await rows(page).first().focus();
      await expect.poll(() => last(page, 'view:activeItem')).toMatchObject({ key: 1, position: 1, hasNext: true });
      const outside = page.getByRole('button', { name: 'outside' });
      await outside.focus();
      await publish(page, 'cmd:navigate', 'next');
      await publish(page, 'cmd:navigate', 'next');
      await expect.poll(() => last(page, 'view:activeItem')).toMatchObject({ key: 3, position: 3, hasNext: false });
      await expect(outside).toBeFocused();
      expect(errors).toEqual([]);
    });
  });
