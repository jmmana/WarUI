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

/** The focused row, the drawn rows and their positions, after the scroll has settled. */
const drawn = (page: Page) =>
  page.evaluate(() => {
    const view = (window as any).view;
    const root = view.shadowRoot!;
    const rows = [...root.querySelectorAll('[data-war-row]')] as HTMLElement[];
    const positions = rows.map((row) =>
      Number(
        row.getAttribute('aria-rowindex') ?? row.getAttribute('aria-posinset'),
      ),
    );
    const active = root.activeElement as HTMLElement | null;
    return {
      count: rows.length,
      focused: active?.dataset['key'],
      keys: rows.map((row) => Number(row.dataset['key'])),
      positions,
      // Where each row sits, in px from the top of the scroller's content.
      offsets: Object.fromEntries(
        rows.map((row) => [
          row.dataset['key'],
          Math.round(
            row.getBoundingClientRect().top -
              view.getBoundingClientRect().top +
              view.scrollTop,
          ),
        ]),
      ) as Record<string, number>,
    };
  });
const scrollTo = async (page: Page, top: number) => {
  await page.evaluate((top) => ((window as any).view.scrollTop = top), top);
  await expect
    .poll(async () => Math.abs((await read(page)).range!.start - top / 40))
    .toBeLessThan(15);
  await read(page);
};

for (const bundler of BUNDLERS)
  for (const option of [
    '{ enabled: true, itemHeight: 40 }',
    '{ enabled: true, itemSize: () => 40 }',
  ])
    test(`a far focused row is drawn on its own (${bundler}, ${option})`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await mount(
        page,
        await loadApp(bundler, 'virtual-engine'),
        'fast',
        option,
      );
      await page.waitForLoadState('networkidle');
      // The engine places rows by the height asked for, so the rows are given that height.
      await page.evaluate(() => {
        const style = document.createElement('style');
        style.textContent =
          '[data-war-row]{box-sizing:border-box;height:40px;overflow:hidden}';
        (window as any).view.shadowRoot.append(style);
      });
      await read(page);
      await page.locator("war-data-view [data-war-row][data-key='1']").focus();
      const home = (await drawn(page)).offsets['1']!;

      await scrollTo(page, 50_000);
      let now = await drawn(page);
      expect(now.count).toBeLessThan(40);
      expect(now.focused).toBe('1');
      expect(now.keys).toEqual([...now.keys].sort((a, b) => a - b));
      expect(now.keys[0]).toBe(1);
      expect(now.positions).toEqual(now.keys.map((key) => key + 1));
      // The far row keeps its place, and the run its own: nothing moved by the gap between them.
      expect(Math.abs(now.offsets['1']! - home)).toBeLessThan(3);
      const pitch =
        now.offsets[String(now.keys[2])]! - now.offsets[String(now.keys[1])]!;
      expect(
        Math.abs(
          now.offsets[String(now.keys[1])]! - home - (now.keys[1]! - 1) * 40,
        ),
      ).toBeLessThan(pitch);

      // Back: the row joins the run again and still holds the focus.
      await scrollTo(page, 0);
      now = await drawn(page);
      expect(now.focused).toBe('1');
      expect(now.keys[0]).toBe(0);
      expect(now.positions).toEqual(now.keys.map((key) => key + 1));

      // The other direction: the focused row below the run.
      await scrollTo(page, 50_000);
      const below = (await drawn(page)).keys.at(-3)!;
      await page
        .locator(`war-data-view [data-war-row][data-key='${below}']`)
        .focus();
      await scrollTo(page, 0);
      now = await drawn(page);
      expect(now.count).toBeLessThan(40);
      expect(now.focused).toBe(String(below));
      expect(now.keys.at(-1)).toBe(below);
      expect(now.keys).toEqual([...now.keys].sort((a, b) => a - b));
      expect(now.positions).toEqual(now.keys.map((key) => key + 1));
      await scrollTo(page, 50_000);
      expect((await drawn(page)).focused).toBe(String(below));
      expect(errors).toEqual([]);
    });

const scrollAway = async (page: Page, top: number) => {
  await page.evaluate((top) => ((window as any).view.scrollTop = top), top);
  await expect
    .poll(async () => Math.abs((await read(page)).range!.start - top / 40))
    .toBeLessThan(60);
  await read(page);
};
/** What has the focus inside the view, with its text selection. */
const holder = (page: Page) =>
  page.evaluate(() => {
    const view = (window as any).view;
    const active = view.shadowRoot.activeElement as HTMLInputElement | null;
    return {
      name: active?.id || active?.getAttribute('part'),
      row: active?.closest('[data-war-row]')?.getAttribute('data-key'),
      selection: [active?.selectionStart, active?.selectionEnd],
    };
  });

for (const bundler of BUNDLERS) {
  test(`a control inside the far row keeps the focus and its selection (${bundler})`, async ({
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
    await page.evaluate(() => {
      const row = (window as any).view.shadowRoot.querySelector(
        "[data-war-row][data-key='1']",
      );
      const button = document.createElement('button');
      button.id = 'act';
      const input = document.createElement('input');
      input.id = 'field';
      input.value = 'abcdef';
      row.append(button, input);
    });
    for (const id of ['act', 'field']) {
      await scrollAway(page, 0);
      await page.evaluate((id) => {
        const element = (window as any).view.shadowRoot.getElementById(
          id,
        ) as HTMLInputElement;
        element.focus();
        if (id === 'field') element.setSelectionRange(2, 4);
      }, id);
      const before = await holder(page);
      expect(before).toMatchObject({ name: id, row: '1' });
      for (const top of [50_000, 0, 50_000, 0]) {
        await scrollAway(page, top);
        expect(await holder(page)).toEqual(before);
      }
    }
  });

  test(`an inline editor in the far row stays open with its text (${bundler})`, async ({
    page,
  }) => {
    await mount(
      page,
      await loadApp(bundler, 'virtual-engine'),
      'fast',
      '{ enabled: true, itemHeight: 40 }',
    );
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      const view = (window as any).view;
      for (const name of ['edit-commit', 'edit-cancel', 'item-edited'])
        view.addEventListener(`war-${name}`, () =>
          (window as any).log.push(name),
        );
      Object.assign(view, {
        layout: 'table',
        rowColumns: [{ field: 'name' }],
        editing: { editableFields: ['name'] },
      });
    });
    await read(page);
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).view.beginEdit(1, 'name')),
      )
      .toBe(true);
    const input = page.locator('war-data-view [part="editor-input"]');
    await expect(input).toBeFocused();
    await input.fill('typed text');
    await input.evaluate((element: HTMLInputElement) =>
      element.setSelectionRange(3, 5),
    );
    const before = await holder(page);
    for (const top of [50_000, 0]) {
      await scrollAway(page, top);
      await expect(input).toHaveValue('typed text');
      expect(await holder(page)).toEqual(before);
    }
    expect(
      await page.evaluate(() =>
        ((window as any).log as string[]).filter((name) => name !== 'range'),
      ),
    ).toEqual([]);
    expect(await page.evaluate(() => (window as any).view.data[1].name)).toBe(
      'R 1',
    );
  });
}

for (const bundler of BUNDLERS) {
  test(`an editor below the run stays open when the list moves its row (${bundler})`, async ({
    page,
  }) => {
    await mount(
      page,
      await loadApp(bundler, 'virtual-engine'),
      'fast',
      '{ enabled: true, itemHeight: 40 }',
    );
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      const view = (window as any).view;
      for (const name of ['edit-commit', 'edit-cancel'])
        view.addEventListener(`war-${name}`, () =>
          (window as any).log.push(name),
        );
      Object.assign(view, {
        layout: 'table',
        rowColumns: [{ field: 'name' }],
        editing: { editableFields: ['name'] },
      });
    });
    await read(page);
    await scrollAway(page, 50_000);
    const key = await page.evaluate(() => {
      const rows = (window as any).view.shadowRoot.querySelectorAll(
        '[data-war-row]',
      );
      return Number(rows[rows.length - 3].getAttribute('data-key'));
    });
    await expect
      .poll(() =>
        page.evaluate(
          (key) => (window as any).view.beginEdit(key, 'name'),
          key,
        ),
      )
      .toBe(true);
    const input = page.locator('war-data-view [part="editor-input"]');
    await expect(input).toBeFocused();
    await input.fill('typed text');
    await input.evaluate((element: HTMLInputElement) =>
      element.setSelectionRange(3, 5),
    );
    const before = await holder(page);
    for (const top of [0, 50_000, 0]) {
      await scrollAway(page, top);
      await expect(input).toHaveValue('typed text');
      expect(await holder(page)).toEqual(before);
    }
    expect(
      await page.evaluate(() =>
        ((window as any).log as string[]).filter((name) => name !== 'range'),
      ),
    ).toEqual([]);
  });
}
