/** Theming and direction of the dashboard (DASH-A21) in a browser, bundled. */
import { expect, test, type Page } from '@playwright/test';
import { build } from 'esbuild';

const ENTRY =
  'packages/components/dist/components/dashboard-layout/war-dashboard-layout.js';

async function loadApp() {
  const out = await build({
    entryPoints: [ENTRY],
    bundle: true,
    splitting: true,
    minify: true,
    format: 'esm',
    outdir: 'app',
    write: false,
    logLevel: 'silent',
  });
  return new Map(
    out.outputFiles.map((file) => [file.path.split('/').at(-1)!, file.text]),
  );
}

let files: Map<string, string>;
test.beforeAll(async () => {
  files = await loadApp();
});

async function open(page: Page, head = '') {
  await page.route('**/bundled-app/**', (route) => {
    const name = new URL(route.request().url()).pathname.split(
      '/bundled-app/',
    )[1]!;
    return name === 'index.html'
      ? route.fulfill({
          contentType: 'text/html',
          body: `<!doctype html><html lang="en"><head>${head}</head><body style="margin:0"></body></html>`,
        })
      : route.fulfill({
          contentType: 'text/javascript',
          body: files.get(name)!,
        });
  });
  await page.goto('/bundled-app/index.html');
  await page.evaluate(async () => {
    await import(/* @vite-ignore */ '/bundled-app/war-dashboard-layout.js');
  });
}

/** Mounts two panels side by side on a 960 px dashboard. */
async function mount(page: Page, props: object = {}, dir = '') {
  await page.evaluate(
    async ([options, direction]) => {
      if (direction) document.documentElement.dir = direction as string;
      const el = Object.assign(document.createElement('war-dashboard-layout'), {
        items: [
          { id: 'a', title: 'A', x: 0, y: 0, w: 3, h: 2 },
          { id: 'b', title: 'B', x: 3, y: 0, w: 3, h: 2 },
        ],
        ...(options as object),
      });
      el.style.width = '960px';
      document.body.replaceChildren(el);
      await (el as unknown as { updateComplete: Promise<unknown> })
        .updateComplete;
    },
    [props, dir] as const,
  );
  await expect(tile(page, 'a')).toBeVisible();
}

const tile = (page: Page, id: string) => page.locator(`.tile[data-id="${id}"]`);

const set = (page: Page, props: object) =>
  page.evaluate(async (options) => {
    const el = document.querySelector('war-dashboard-layout')!;
    Object.assign(el, options);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
  }, props);

/** Pixels between the two panels, once their moves end. */
const gap = (page: Page) => async () => {
  const a = (await tile(page, 'a').boundingBox())!;
  const b = (await tile(page, 'b').boundingBox())!;
  return Math.round(b.x > a.x ? b.x - (a.x + a.width) : a.x - (b.x + b.width));
};

const duration = (page: Page) =>
  tile(page, 'a').evaluate(
    (node) => getComputedStyle(node).transitionDuration.split(',')[0],
  );

const layout = (page: Page) => () =>
  page.evaluate(() =>
    (
      document.querySelector('war-dashboard-layout') as unknown as {
        getLayout(): { id: string; x: number; w: number }[];
      }
    )
      .getLayout()
      .map(({ id, x, w }) => `${id}:${x}:${w}`)
      .sort()
      .join(' '),
  );

test('keeps the 2.0.0 gap and duration when nothing is set', async ({
  page,
}) => {
  await open(page);
  await mount(page);
  await expect.poll(gap(page)).toBe(8);
  expect(await duration(page)).toBe('0.2s');
  const values = await page.evaluate(() => {
    const el = document.querySelector('war-dashboard-layout')!;
    return [el.gap, el.transitionDuration];
  });
  expect(values).toEqual([8, 200]);
});

test('F02/F17 applies the page tokens, and a property wins over them', async ({
  page,
}) => {
  await open(
    page,
    '<style>war-dashboard-layout{--war-dash-gap-column:1.5rem;--war-dash-duration-reflow:500ms}</style>',
  );
  await mount(page);
  await expect.poll(gap(page)).toBe(24);
  expect(await duration(page)).toBe('0.5s');
  await set(page, { gap: 16, transitionDuration: 100 });
  await expect.poll(gap(page)).toBe(16);
  expect(await duration(page)).toBe('0.1s');
});

test('F02 applies a gap token set through `tokens`', async ({ page }) => {
  await open(page);
  await mount(page);
  await set(page, { tokens: { '--war-dash-gap-column': '32px' } });
  await expect.poll(gap(page)).toBe(32);
});

test('F05 shows the handles only on focus with handle-visibility focus', async ({
  page,
}) => {
  await open(page);
  await mount(page, { editable: true, handleVisibility: 'focus' });
  const grip = tile(page, 'a').locator('.grip');
  await tile(page, 'a').hover();
  await expect(grip).toHaveCSS('opacity', '0');
  await tile(page, 'a').focus();
  await expect(grip).toHaveCSS('opacity', '1');
});

test('F14 drops a tile token that was removed', async ({ page }) => {
  await open(page);
  const item = { id: 'a', title: 'A', x: 0, y: 0, w: 3, h: 2 };
  await mount(page);
  await set(page, {
    items: [{ ...item, tokens: { '--war-dash-tile-bg': 'rgb(1, 2, 3)' } }],
  });
  await expect(tile(page, 'a')).toHaveCSS('background-color', 'rgb(1, 2, 3)');
  await set(page, { items: [item] });
  await expect(tile(page, 'a')).not.toHaveCSS(
    'background-color',
    'rgb(1, 2, 3)',
  );
});

test('F15 ignores a false class and a throwing tileClass', async ({ page }) => {
  await open(page);
  await mount(page);
  await page.evaluate(async () => {
    const el = document.querySelector('war-dashboard-layout') as unknown as {
      tileClass: (item: { id: string }) => unknown;
      updateComplete: Promise<unknown>;
    };
    el.tileClass = (item) => {
      if (item.id === 'b') throw new Error('broken callback');
      return false;
    };
    await el.updateComplete;
  });
  await expect(tile(page, 'a')).toHaveAttribute('class', 'tile');
  await expect(tile(page, 'b')).toHaveAttribute('class', 'tile');
});

test('F25 mirrors the grid and the pointer moves in right-to-left', async ({
  page,
}) => {
  await open(page);
  await mount(page, { editable: true, columns: 12 }, 'rtl');
  const grid = (await page.locator('.grid').boundingBox())!;
  const edge = async (id: string) => {
    const box = (await tile(page, id).boundingBox())!;
    return Math.round(grid.x + grid.width - (box.x + box.width));
  };
  await expect.poll(() => edge('a')).toBe(0);
  const column = (grid.width - 11 * 8) / 12 + 8;
  const drag = async (selector: string, columns: number) => {
    const box = (await page.locator(selector).boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - columns * column, y, { steps: 8 });
    await page.mouse.up();
  };
  await drag('.tile[data-id="b"] .grip', 3);
  await expect.poll(layout(page)).toBe('a:0:3 b:6:3');
  await drag('.tile[data-id="a"] .handle', 2);
  await expect.poll(layout(page)).toBe('a:0:5 b:6:3');
});

for (const [name, apply] of [
  ['setTheme', 'property'],
  ['an ancestor data-war-theme', 'ancestor'],
] as const) {
  test(`F07/F18 recolours the panels through ${name}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page);
    await mount(page);
    const colour = () =>
      tile(page, 'a').evaluate((n) => getComputedStyle(n).backgroundColor);
    const light = await colour();
    await page.evaluate((how) => {
      const el = document.querySelector('war-dashboard-layout')!;
      if (how === 'ancestor') {
        const section = document.createElement('section');
        section.setAttribute('data-war-theme', 'dark');
        document.body.append(section);
        section.append(el);
      } else
        (el as unknown as { setTheme(name: string): void }).setTheme('dark');
    }, apply);
    await expect.poll(colour).not.toBe(light);
  });
}
