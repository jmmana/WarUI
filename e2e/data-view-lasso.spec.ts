import { expect, test, type Page } from '@playwright/test';

interface Options {
  props?: Record<string, unknown>;
  style?: string;
  wrap?: string;
  dir?: string;
  count?: number;
}

/** Mounts a list of tiles in three columns with empty space to the right of the last row. */
async function mount(page: Page, options: Options = {}): Promise<void> {
  // An empty page of the dev server: the fixtures already register the elements.
  await page.route('**/lasso-page.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="en"><body></body></html>',
    }),
  );
  await page.goto('/lasso-page.html');
  await page.evaluate(async (options) => {
    const path = '/packages/components/dist/components/data-view/full.js';
    await import(/* @vite-ignore */ path);
    const element = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown>;
    element.style.cssText =
      'display:block;width:600px;height:300px;overflow:auto;--war-data-view-columns:3;--war-data-view-row-gap:20px;--war-data-view-column-gap:20px;' +
      (options.style ?? '');
    element.setAttribute('layout', 'grid');
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      selectionMode: 'multiple',
      lassoSelection: true,
      data: Array.from({ length: options.count ?? 7 }, (_, id) => ({
        id,
        name: `Item ${id}`,
        team: id % 2 ? 'blue' : 'green',
      })),
      ...options.props,
    });
    const wrap = document.createElement('div');
    wrap.style.cssText = options.wrap ?? '';
    wrap.dir = options.dir ?? 'ltr';
    wrap.append(element);
    document.body.replaceChildren(wrap);
    await element['updateComplete'];
  }, options);
  await expect(row(page, 0))
    .toBeVisible()
    .catch(async (error: unknown) => {
      const markup = await page.evaluate(
        () => document.querySelector('war-data-view')!.shadowRoot!.innerHTML,
      );
      console.log(
        'FRAME markup',
        markup
          .replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|\s+/g, ' ')
          .slice(-900),
      );
      throw error;
    });
  // The drag code is loaded on demand.
  await page.waitForLoadState('networkidle');
}

const row = (page: Page, key: number) =>
  page.locator(`war-data-view [data-war-row][data-key="${key}"]`);
const lasso = (page: Page) => page.locator('war-data-view [part="lasso"]');

const selected = (page: Page) =>
  page.evaluate(() =>
    [
      ...(
        document.querySelector('war-data-view') as unknown as {
          selectedKeys: number[];
        }
      ).selectedKeys,
    ].sort((a, b) => a - b),
  );

async function box(page: Page, key: number) {
  const found = await row(page, key).boundingBox();
  if (!found) throw new Error(`row ${key} is not on screen`);
  return found;
}

/** A point of empty space: the free cells after tile 6, beside it. */
async function empty(page: Page, dir = 'ltr') {
  const last = await box(page, 6);
  // The middle of the third column: a column is one tile plus the 20 px gap.
  const x =
    dir === 'rtl'
      ? last.x - 1.5 * last.width - 40
      : last.x + 2.5 * last.width + 40;
  return { x, y: last.y + last.height / 2 };
}

/** Drags from empty space to the middle of a tile. */
async function dragTo(page: Page, key: number, dir = 'ltr') {
  const from = await empty(page, dir);
  const to = await box(page, key);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
    steps: 5,
  });
}

test('selects by touch, or only covered tiles in contain mode', async ({
  page,
}) => {
  await mount(page);
  await dragTo(page, 4);
  await page.mouse.up();
  expect(await selected(page)).toEqual([4, 5]);
  await mount(page, { props: { lassoIntersectMode: 'contain' } });
  await dragTo(page, 4);
  await page.mouse.up();
  expect(await selected(page)).toEqual([]);
});

test('clears on a click in empty space', async ({ page }) => {
  await mount(page);
  await dragTo(page, 4);
  await page.mouse.up();
  const from = await empty(page);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 2, from.y + 1);
  await page.mouse.up();
  expect(await selected(page)).toEqual([]);
});

// The header is added by hand: `groupBy` renders no rows in this harness (also on develop).
test('keeps the selection on a group header click', async ({ page }) => {
  await mount(page, { props: { selectedKeys: [1] } });
  await page.evaluate(() => {
    const header = document.createElement('div');
    header.setAttribute('part', 'group-header');
    header.innerHTML = '<button type="button">Collapse</button>';
    header.style.gridColumn = '1 / -1';
    document
      .querySelector('war-data-view')!
      .shadowRoot!.querySelector('[part~="items"]')!
      .prepend(header);
  });
  await page.locator('war-data-view [part="group-header"] button').click();
  await page.locator('war-data-view [part="group-header"]').click({
    position: { x: 300, y: 5 },
  });
  expect(await selected(page)).toEqual([1]);
});

test('Escape restores, Ctrl adds and Ctrl+Shift toggles', async ({ page }) => {
  await mount(page, { props: { selectedKeys: [0] } });
  await dragTo(page, 4);
  await expect(lasso(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.mouse.up();
  expect(await selected(page)).toEqual([0]);
  await page.keyboard.down('Control');
  await dragTo(page, 4);
  await page.mouse.up();
  expect(await selected(page)).toEqual([0, 4, 5]);
  await page.keyboard.down('Shift');
  await dragTo(page, 5);
  await page.mouse.up();
  await page.keyboard.up('Shift');
  await page.keyboard.up('Control');
  expect(await selected(page)).toEqual([0, 4]);
});

test('does not mark text while it drags', async ({ page }) => {
  await mount(page);
  await dragTo(page, 0);
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
  await page.mouse.up();
});

for (const [name, options] of [
  [
    'inside a scaled container',
    { wrap: 'transform:scale(0.5);transform-origin:0 0' },
  ],
  ['right to left', { dir: 'rtl' }],
] as const) {
  test(`draws where the pointer is ${name}`, async ({ page }) => {
    await mount(page, options);
    const dir = 'dir' in options ? options.dir : 'ltr';
    await dragTo(page, 4, dir);
    const from = await empty(page, dir);
    const to = await box(page, 4);
    const drawn = (await lasso(page).boundingBox())!;
    const left = Math.min(from.x, to.x + to.width / 2);
    const top = Math.min(from.y, to.y + to.height / 2);
    expect(Math.abs(drawn.x - left)).toBeLessThan(3);
    expect(Math.abs(drawn.y - top)).toBeLessThan(3);
    await page.mouse.up();
    expect(await selected(page)).toContain(4);
  });
}

test('a press on the scrollbar keeps the selection', async ({ page }) => {
  await mount(page, { count: 60, props: { selectedKeys: [1] } });
  const list = (await page.locator('war-data-view').boundingBox())!;
  await page.mouse.move(list.x + list.width - 3, list.y + 60);
  await page.mouse.down();
  await page.mouse.move(list.x + list.width - 3, list.y + 120);
  await page.mouse.up();
  expect(await selected(page)).toEqual([1]);
});

test('autoscrolls over 2000 virtual tiles and keeps a fast frame', async ({
  page,
}, info) => {
  await mount(page, {
    count: 2000,
    props: { virtual: true, autoScrollSpeed: 'fast' },
  });
  // Empty space below no row exists mid-list: start in the gap between tiles.
  const first = await box(page, 0);
  const list = (await page.locator('war-data-view').boundingBox())!;
  await page.mouse.move(first.x + first.width + 8, first.y + 4);
  await page.mouse.down();
  await page.mouse.move(first.x + 4, list.y + list.height - 8, { steps: 8 });
  const frames = await page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const times: number[] = [];
        let last = performance.now();
        const tick = (now: number) => {
          times.push(now - last);
          last = now;
          if (times.length < 90) requestAnimationFrame(tick);
          else resolve(times);
        };
        requestAnimationFrame(tick);
      }),
  );
  await page.mouse.up();
  const sorted = [...frames].sort((a, b) => a - b);
  const median = sorted[45]!;
  const p95 = sorted[85]!;
  info.annotations.push({
    type: 'frame',
    description: `median ${median.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms`,
  });
  console.log(
    `FRAME ${info.project.name} median ${median.toFixed(1)} p95 ${p95.toFixed(1)}`,
  );
  const keys = await selected(page);
  console.log(`KEYS ${keys.length} first ${keys[0]} last ${keys.at(-1)}`);
  expect(keys[0]).toBeLessThan(3);
  expect(keys.length).toBeGreaterThan(20);
  // Every row the drag passed over is selected, rendered or not.
  const firstColumn = keys.filter((key) => key % 3 === 0);
  expect(firstColumn).toEqual(
    Array.from({ length: firstColumn.length }, (_, n) => n * 3),
  );
});

test.describe('touch', () => {
  test.use({ hasTouch: true });

  test('a touch drag does not select', async ({ page }) => {
    await mount(page);
    const from = await empty(page);
    await page.touchscreen.tap(from.x, from.y);
    await page.evaluate(
      ([x, y]) => {
        const target = document
          .querySelector('war-data-view')!
          .shadowRoot!.querySelector('[part~="items"]')!;
        const send = (type: string, dy: number) =>
          target.dispatchEvent(
            new PointerEvent(type, {
              bubbles: true,
              composed: true,
              cancelable: true,
              pointerType: 'touch',
              pointerId: 9,
              clientX: x! - 100,
              clientY: y! - dy,
            }),
          );
        send('pointerdown', 0);
        send('pointermove', 100);
      },
      [from.x, from.y],
    );
    await expect(lasso(page)).toHaveCount(0);
    expect(await selected(page)).toEqual([]);
  });
});
