/**
 * `virtualization` and `applyTransaction()` from the component entry alone, in
 * minified esbuild and Vite builds.
 */
import { expect, test, type Page } from '@playwright/test';
import {
  BUNDLERS,
  loadApp,
  openApp,
  type App,
  type Code,
} from './data-view-app.js';

async function mount(
  page: Page,
  app: App,
  code: Code,
  virtualization?: string,
): Promise<void> {
  const rows = virtualization ? 5000 : 200;
  await openApp(page, app, code);
  await page.evaluate(
    ([virtualization, rows]) => {
      const view = document.createElement('war-data-view') as any;
      view.style.cssText =
        'display:block;width:600px;height:400px;overflow:auto';
      const log: string[] = [];
      view.addEventListener('war-visible-range-change', () =>
        log.push('range'),
      );
      Object.assign(view, {
        keyField: 'id',
        data: Array.from({ length: rows as number }, (_, id) => ({
          id,
          name: `R ${id}`,
        })),
        ...(virtualization
          ? {
              virtualization: new Function(
                `return ${virtualization as string}`,
              )(),
            }
          : {}),
      });
      Object.assign(window, { view, log });
      document.body.append(view);
    },
    [virtualization, rows] as const,
  );
  await expect(
    page.locator('war-data-view [data-war-row]').first(),
  ).toBeVisible();
}

const read = (page: Page) =>
  page.evaluate(async () => {
    const view = (window as any).view;
    await view.updateComplete;
    await new Promise((r) => setTimeout(r, 250));
    return {
      range: view.getVisibleRange() as
        { start: number; end: number } | undefined,
      events: ((window as any).log as string[]).length,
      first: view.data[0].name as string,
      size: view.data.length as number,
    };
  });
const transact = (page: Page) =>
  page.evaluate(() =>
    (window as any).view.applyTransaction({
      add: [
        { id: 9001, name: 'new' },
        { id: 9002, name: 'newer' },
      ],
      update: [{ id: 0, name: 'changed' }],
      remove: [1],
    }),
  );

for (const bundler of BUNDLERS) {
  test.describe(`virtual engine (${bundler})`, () => {
    let app: App;
    const errors: string[] = [];
    test.beforeAll(async () => {
      app = await loadApp(bundler, 'virtual-engine');
    });
    test.beforeEach(({ page }) => {
      errors.length = 0;
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    });
    test.afterEach(() => expect(errors).toEqual([]));

    for (const [name, option, at] of [
      [
        'a fixed height',
        '{ enabled: true, itemHeight: 60, overscan: 2 }',
        40_000 / 60,
      ],
      ['a number', '{ enabled: true, itemSize: 100, overscan: 0 }', 400],
      [
        'a function',
        '{ enabled: true, itemSize: (i) => (i % 2 ? 80 : 30) }',
        40_000 / 55,
      ],
    ] as const)
      test(`the window follows ${name}`, async ({ page }) => {
        await mount(page, app, 'fast', option);
        await page.waitForLoadState('networkidle');
        await read(page);
        await page.evaluate(() => ((window as any).view.scrollTop = 40_000));
        await expect
          .poll(async () => (await read(page)).range?.start)
          .toBeGreaterThan(at - 10);
        const { range, events } = await read(page);
        expect(range!.start).toBeLessThan(at + 10);
        expect(range!.end - range!.start).toBeLessThan(30);
        expect(events).toBeGreaterThan(0);
      });

    test('a transaction applies by key', async ({ page }) => {
      await mount(page, app, 'fast', '{ enabled: true, itemHeight: 40 }');
      await page.waitForLoadState('networkidle');
      await read(page);
      expect(await transact(page)).toEqual({
        added: 2,
        updated: 1,
        removed: 1,
      });
      expect(await read(page)).toMatchObject({ first: 'changed', size: 5001 });
    });

    test('a transaction made before the code arrives is not lost', async ({
      page,
    }) => {
      let release!: () => void;
      await mount(
        page,
        app,
        new Promise<void>((resolve) => (release = resolve)),
      );
      expect(await transact(page)).toEqual({
        added: 0,
        updated: 0,
        removed: 0,
      });
      // The view does not settle until the code is there, so its data is read as it is.
      expect(await page.evaluate(() => (window as any).view.data.length)).toBe(
        200,
      );
      release();
      await expect.poll(async () => (await read(page)).size).toBe(201);
      expect((await read(page)).first).toBe('changed');
    });
  });
}

for (const bundler of BUNDLERS)
  test(`a focused row does not grow the window unless asked (${bundler})`, async ({
    page,
  }) => {
    await mount(
      page,
      await loadApp(bundler, 'virtual-engine'),
      'fast',
      '{ enabled: true, itemHeight: 40 }',
    );
    await page.waitForLoadState('networkidle');
    await read(page);
    await page.locator('war-data-view [data-war-row]').first().focus();
    await page.evaluate(() => ((window as any).view.scrollTop = 40_000));
    await expect
      .poll(async () => (await read(page)).range?.start)
      .toBeGreaterThan(900);
    expect(
      await page.locator('war-data-view [data-war-row]').count(),
    ).toBeLessThan(40);
  });
