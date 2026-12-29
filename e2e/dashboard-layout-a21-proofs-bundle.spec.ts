/** Timing, pixel and media proofs of the dashboard theming rows (DASH-A21), bundled. */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';
import { pixel, ratio } from './dashboard-layout-a21-paint.js';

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
const style = (page: Page, selector: string, property: string) => () =>
  page
    .locator(selector)
    .first()
    .evaluate(
      (node, name) => getComputedStyle(node).getPropertyValue(name),
      property,
    );

test('a changed gap token is laid out on the next frame, with exact widths (F02)', async ({
  page,
}) => {
  await mount(page);
  const frames = await page.evaluate(async () => {
    const root = document.querySelector('war-dashboard-layout')!.shadowRoot!;
    const b = root.querySelector<HTMLElement>('.tile[data-id="b"]')!;
    const before = b.style.getPropertyValue('--_x');
    const rule = document.createElement('style');
    rule.textContent = 'war-dashboard-layout{--war-dash-gap-column:30px}';
    await new Promise(requestAnimationFrame);
    document.head.append(rule);
    for (let frame = 1; frame < 30; frame++) {
      await new Promise(requestAnimationFrame);
      if (b.style.getPropertyValue('--_x') !== before) return frame;
    }
    return 30;
  });
  // The first frame styles the rule; the layout follows on the one after.
  expect(frames).toBeLessThanOrEqual(2);
  const grid = (await page.locator('.grid').boundingBox())!;
  const column = (grid.width - 11 * 30) / 12;
  await expect
    .poll(async () =>
      Math.abs(
        (await tile(page, 'a').boundingBox())!.width - (3 * column + 2 * 30),
      ),
    )
    .toBeLessThanOrEqual(0.5);
});

test('the focus ring follows the panel radius and stays over a touching neighbour (F03, F16)', async ({
  page,
  browserName,
}) => {
  await mount(page, {
    gap: 0,
    tokens: {
      '--war-dash-radius-focus': '24px',
      '--war-dash-focus-color': 'rgb(255, 0, 0)',
      '--war-dash-focus-width': '4px',
      '--war-dash-focus-offset': '4px',
    },
  });
  await tile(page, 'a').focus();
  await expect.poll(style(page, tileA, 'border-top-left-radius')).toBe('24px');
  await page.waitForTimeout(300);
  const box = (await tile(page, 'a').boundingBox())!;
  // The ring is 4 to 8px outside the panel, around a corner of radius 24 + 4.
  const centre = { x: box.x + 24, y: box.y + 24 };
  const along: string[] = [];
  for (let out = 26; out <= 34; out += 1) {
    const step = out * Math.SQRT1_2;
    along.push(await pixel(page, centre.x - step, centre.y - step));
  }
  // Red on the arc. Firefox curves its outline corner elsewhere, so only its edges are read.
  if (browserName !== 'firefox') expect(along).toContain('255,0,0');
  expect(await pixel(page, box.x - 6, box.y - 6)).not.toBe('255,0,0');
  expect(await pixel(page, box.x + box.width + 5, box.y + box.height / 2)).toBe(
    '255,0,0',
  );
});

test('a refused drop preview is dotted and striped (F06)', async ({ page }) => {
  await mount(page, { editable: true, collisionMode: 'block' });
  await tile(page, 'a').focus();
  await page.keyboard.press(' ');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.placeholder')).toHaveAttribute(
    'data-invalid',
    '',
  );
  await expect
    .poll(style(page, '.placeholder', 'outline-style'))
    .toBe('dotted');
  await expect
    .poll(style(page, '.placeholder', 'background-image'))
    .toContain('repeating-linear-gradient');
  await page.keyboard.press('Escape');
});

for (const theme of ['light', 'dark', 'high-contrast'])
  test(`buttons and every preset keep readable text in ${theme} (F04, F07)`, async ({
    page,
  }) => {
    await mount(page, { theme, editable: true });
    await page.waitForTimeout(200);
    const action = page.locator(`${tileA} .action`);
    const base = await style(page, tileA, 'background-color')();
    const button = await action.evaluate((n) => [
      getComputedStyle(n).color,
      getComputedStyle(n).backgroundColor,
    ]);
    expect(
      await ratio(page, button[0]!, [base, button[1]!]),
    ).toBeGreaterThanOrEqual(theme === 'high-contrast' ? 7 : 4.5);
    const presets = await page.evaluate(async () => {
      const path = '/bundled-app/dashboard-chrome-presets.js';
      const module = (await import(/* @vite-ignore */ path)) as {
        dashboardChromePresets: Record<string, Props>;
      };
      return module.dashboardChromePresets;
    });
    // A ghost panel is see-through: what is behind it is the page, in the theme's surface.
    for (const [name, tokens] of Object.entries(presets)) {
      await page.evaluate(
        (next) =>
          Object.assign(document.querySelector('war-dashboard-layout')!, {
            tokens: next,
          }),
        tokens,
      );
      await page.waitForTimeout(100);
      const title = await style(page, `${tileA} .title`, 'color')();
      const own = await style(page, tileA, 'background-color')();
      expect(
        await ratio(page, title, [base, own]),
        name,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

test('theming stops listening when the element leaves (F08)', async ({
  page,
}) => {
  await page.evaluate(() => {
    const live = new Set<unknown>();
    Object.assign(window, { live });
    const real = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      const list = real(query);
      const add = list.addEventListener.bind(list);
      const remove = list.removeEventListener.bind(list);
      list.addEventListener = ((type: string, fn: EventListener) => {
        live.add(fn);
        add(type, fn);
      }) as typeof list.addEventListener;
      list.removeEventListener = ((type: string, fn: EventListener) => {
        live.delete(fn);
        remove(type, fn);
      }) as typeof list.removeEventListener;
      return list;
    };
  });
  const count = () =>
    page.evaluate(
      () => (window as unknown as { live: Set<unknown> }).live.size,
    );
  await mount(page, { theme: 'dark' });
  await expect.poll(count).toBeGreaterThan(0);
  await page.evaluate(() => document.body.replaceChildren());
  await expect.poll(count).toBe(0);
});

test('auto on a dark system has no light frame (F08)', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const seen = await page.evaluate(async () => {
    const colours: string[] = [];
    const el = Object.assign(document.createElement('war-dashboard-layout'), {
      items: [{ id: 'a', title: 'A', x: 0, y: 0, w: 3, h: 2 }],
      theme: 'auto',
    });
    document.body.replaceChildren(el);
    for (let frame = 0; frame < 30; frame++) {
      await new Promise(requestAnimationFrame);
      const node = el.shadowRoot?.querySelector('.tile');
      if (node) colours.push(getComputedStyle(node).backgroundColor);
    }
    return [...new Set(colours)];
  });
  expect(seen).toHaveLength(1);
});

test('the same events with and without motion (F17)', async ({ page }) => {
  const run = async (reducedMotion: 'reduce' | 'no-preference') => {
    await page.emulateMedia({ reducedMotion });
    await mount(page, { editable: true });
    await page.evaluate(() => {
      const log: string[] = [];
      Object.assign(window, { log });
      const el = document.querySelector('war-dashboard-layout')!;
      for (const name of [
        'war-drag-start',
        'war-drag-end',
        'war-layout-change',
      ])
        el.addEventListener(name, (e) =>
          log.push(`${name} ${JSON.stringify((e as CustomEvent).detail)}`),
        );
    });
    await tile(page, 'a').focus();
    for (const key of [' ', 'ArrowDown', ' ']) await page.keyboard.press(key);
    await page.waitForTimeout(400);
    return page.evaluate(() => (window as unknown as { log: string[] }).log);
  };
  const moving = await run('no-preference');
  expect(moving.length).toBeGreaterThanOrEqual(3);
  expect(await run('reduce')).toEqual(moving);
});

test('a custom theme leaves no trace with cascade layers (F20)', async ({
  page,
}) => {
  const tokens = () =>
    page.evaluate(() => {
      const el = document.querySelector('war-dashboard-layout')!;
      const tileStyle = getComputedStyle(
        el.shadowRoot!.querySelector('.tile')!,
      );
      return [
        el.getTokens(),
        tileStyle.backgroundColor,
        tileStyle.borderTopLeftRadius,
        tileStyle.color,
      ];
    });
  await mount(page, { cssLayer: true, theme: 'light' });
  await page.waitForTimeout(200);
  const never = await tokens();
  await page.evaluate(async () => {
    const path = '/bundled-app/dashboard-themes.js';
    const themes = await import(/* @vite-ignore */ path);
    themes.setDashboardTheme(
      themes.createDashboardTheme('brand', {
        extends: 'dark',
        tokens: { '--war-dash-radius-tile': '77px' },
      }),
    );
  });
  await mount(page, { cssLayer: true, theme: 'brand' });
  await expect.poll(style(page, tileA, 'border-top-left-radius')).toBe('77px');
  for (let redraw = 0; redraw < 3; redraw++)
    await page.evaluate(() =>
      (
        document.querySelector('war-dashboard-layout') as unknown as {
          requestUpdate(): void;
        }
      ).requestUpdate(),
    );
  await page.evaluate(() =>
    Object.assign(document.querySelector('war-dashboard-layout')!, {
      theme: 'light',
    }),
  );
  await expect.poll(tokens).toEqual(never);
});
