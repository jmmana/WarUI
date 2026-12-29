/** Edge handles, keyboard drag handles and touch targets of the dashboard (DASH-A21), bundled. */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

type Props = Record<string, unknown>;
const HEAD =
  '<style>body{padding:40px}war-dashboard-layout{display:block;width:960px}</style>';
const ITEMS = [
  {
    id: 'a',
    title: 'A',
    x: 0,
    y: 0,
    w: 3,
    h: 2,
    actions: [{ id: 'go', label: 'Go' }],
  },
  { id: 'b', title: 'B', x: 3, y: 0, w: 3, h: 2 },
];

test.beforeEach(async ({ page }) => {
  await open(page, HEAD);
});

async function mount(page: Page, props: Props = {}, inner = '') {
  await page.evaluate(
    async ([items, options, html]) => {
      const el = document.createElement('war-dashboard-layout');
      el.innerHTML = html as string;
      Object.assign(el, { items, ...(options as object) });
      document.body.replaceChildren(el);
      await (el as unknown as { updateComplete: Promise<unknown> })
        .updateComplete;
    },
    [ITEMS, props, inner] as const,
  );
  await expect(tile(page, 'a')).toBeVisible();
}

const tileA = '.tile[data-id="a"]';
test('the edge handles change one side only (F05)', async ({ page }) => {
  await mount(page, { editable: true, resizeHandles: ['e', 's'] });
  await expect(page.locator(`${tileA} .handle[data-edge='e']`)).toBeVisible();
  await expect(page.locator(`${tileA} .handle:not([data-edge])`)).toBeHidden();
  const size = async () => (await tile(page, 'a').boundingBox())!;
  const drag = async (edge: string, dx: number, dy: number) => {
    const box = (await page
      .locator(`${tileA} .handle[data-edge='${edge}']`)
      .boundingBox())!;
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + dx, at.y + dy, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  };
  const start = await size();
  await drag('e', 90, 90);
  const wider = await size();
  expect(wider.width).toBeGreaterThan(start.width);
  expect(wider.height).toBe(start.height);
  await drag('s', 90, 90);
  const taller = await size();
  expect(taller.height).toBeGreaterThan(wider.height);
  expect(taller.width).toBe(wider.width);
});

test('a focusable drag handle picks the panel up from the keyboard (F13)', async ({
  page,
}) => {
  await mount(
    page,
    { editable: true },
    '<div slot="header-a"><b data-title>Sales</b> <span data-drag-handle>::</span></div>',
  );
  const handle = page.locator('[data-drag-handle]');
  await expect(handle).toHaveAttribute('tabindex', '0');
  await handle.focus();
  const top = (await tile(page, 'a').boundingBox())!.y;
  for (const key of [' ', 'ArrowDown', ' ']) await page.keyboard.press(key);
  await expect
    .poll(async () => (await tile(page, 'a').boundingBox())!.y)
    .toBeGreaterThan(top);
  await expect(tile(page, 'a')).not.toHaveAttribute('data-dragging');
});

test('negative spacing tokens neither overlap nor break the grid (F02)', async ({
  page,
}) => {
  await mount(page, {
    tokens: {
      '--war-dash-padding-outer': '-20px',
      '--war-dash-gap-column': '-20px',
    },
  });
  await page.waitForTimeout(200);
  const [a, grid] = await Promise.all(
    [tile(page, 'a'), page.locator('.grid')].map(
      async (l) => (await l.boundingBox())!,
    ),
  );
  const b = (await tile(page, 'b').boundingBox())!;
  expect(a!.x).toBe(grid!.x);
  expect(Math.round(b.x - a!.x - a!.width)).toBe(8);
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true });
  test('grip and handle are at least 44px (F05)', async ({ page }) => {
    const coarse = await page.evaluate(
      () => matchMedia('(pointer: coarse)').matches,
    );
    test.skip(
      !coarse,
      'this browser keeps a fine pointer with touch emulation',
    );
    await mount(page, { editable: true });
    for (const part of ['grip', 'handle']) {
      const box = (await page.locator(`${tileA} .${part}`).boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
  });
});

for (const dir of ['ltr', 'rtl'])
  test(`the start and top handles keep the opposite sides, ${dir} (F08)`, async ({
    page,
  }) => {
    await mount(page, {
      dir,
      editable: true,
      compact: 'none',
      items: [{ id: 'a', title: 'A', x: 4, y: 2, w: 4, h: 2 }],
      resizeHandles: ['w', 'n'],
    });
    const box = async () => (await tile(page, 'a').boundingBox())!;
    const drag = async (edge: string, dx: number, dy: number) => {
      const handle = page.locator(`${tileA} .handle[data-edge='${edge}']`);
      await expect(handle).toHaveAttribute('aria-hidden', 'true');
      const at = (await handle.boundingBox())!;
      expect(Math.min(at.width, at.height)).toBeGreaterThanOrEqual(24);
      await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
      await page.mouse.down();
      await page.mouse.move(
        at.x + at.width / 2 + dx,
        at.y + at.height / 2 + dy,
        { steps: 8 },
      );
      await page.mouse.up();
      await page.waitForTimeout(400);
    };
    // The start side is on the right in right to left.
    const end = async () => {
      const now = await box();
      return Math.round(dir === 'rtl' ? now.x : now.x + now.width);
    };
    const start = await box();
    const fixedEnd = await end();
    await drag('w', dir === 'rtl' ? 160 : -160, 0);
    const wider = await box();
    expect(wider.width).toBeGreaterThan(start.width);
    expect(await end()).toBe(fixedEnd);
    await drag('n', 0, -120);
    const taller = await box();
    expect(taller.height).toBeGreaterThan(wider.height);
    expect(Math.round(taller.y + taller.height)).toBe(
      Math.round(wider.y + wider.height),
    );
    expect(await end()).toBe(fixedEnd);
  });
