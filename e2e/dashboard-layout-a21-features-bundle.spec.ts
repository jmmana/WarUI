/** Tokens, presets, density and handles of the dashboard (DASH-A21), bundled. */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

type Props = Record<string, unknown>;

test.beforeEach(async ({ page }) => {
  await open(
    page,
    '<style>war-dashboard-layout{display:block;width:960px}</style>',
  );
});

async function mount(page: Page, props: Props = {}, inner = '') {
  await page.evaluate(
    async ([options, html]) => {
      const el = document.createElement('war-dashboard-layout');
      el.innerHTML = html as string;
      Object.assign(el, {
        items: [
          { id: 'a', title: 'A', x: 0, y: 0, w: 3, h: 2 },
          { id: 'b', title: 'B', x: 3, y: 0, w: 3, h: 2 },
        ],
        ...(options as object),
      });
      const seen: [string, unknown][] = [];
      Object.assign(window, { seen });
      for (const name of [
        'war-theme-change',
        'war-density-change',
        'war-drag-start',
        'war-drag-end',
        'war-layout-change',
      ])
        el.addEventListener(name, (event) => {
          const node = el.shadowRoot!.querySelector('.tile[data-id="a"]');
          seen.push([
            name,
            {
              ...(event as CustomEvent).detail,
              dragging: !!node?.hasAttribute('data-dragging'),
            },
          ]);
        });
      document.body.replaceChildren(el);
      await (el as unknown as { updateComplete: Promise<unknown> })
        .updateComplete;
    },
    [props, inner] as const,
  );
  await expect(tile(page, 'a')).toBeVisible();
}

const set = (page: Page, props: Props) =>
  page.evaluate((next) => {
    Object.assign(document.querySelector('war-dashboard-layout')!, next);
  }, props);

const seen = (page: Page, name: string) =>
  page.evaluate(
    (wanted) =>
      (window as unknown as { seen: [string, Record<string, unknown>][] }).seen
        .filter(([event]) => event === wanted)
        .map(([, detail]) => detail),
    name,
  );

const style = (page: Page, selector: string, property: string) => () =>
  page
    .locator(selector)
    .first()
    .evaluate(
      (node, name) => getComputedStyle(node).getPropertyValue(name),
      property,
    );

const tileA = '.tile[data-id="a"]';

test('getTokens lists what the element computes and tokens change the looks (F01, F03)', async ({
  page,
}) => {
  await mount(page);
  const differing = await page.evaluate(() => {
    const el = document.querySelector('war-dashboard-layout')!;
    const computed = getComputedStyle(el);
    return Object.entries(el.getTokens()).filter(
      ([name, value]) => computed.getPropertyValue(name).trim() !== value,
    );
  });
  expect(differing).toEqual([]);
  for (const radius of ['0px', '8px', '24px']) {
    await set(page, { tokens: { '--war-dash-radius-tile': radius } });
    await expect
      .poll(style(page, tileA, 'border-top-left-radius'))
      .toBe(radius);
    await expect
      .poll(style(page, `${tileA} header`, 'border-top-left-radius'))
      .toBe(`${Math.max(0, parseInt(radius) - 1)}px`);
  }
});

test('the four chrome presets change looks and no markup, and ghost keeps an edge on focus (F04)', async ({
  page,
}) => {
  await mount(page);
  const presets = await page.evaluate(async () => {
    const path = '/bundled-app/dashboard-chrome-presets.js';
    const module = (await import(/* @vite-ignore */ path)) as {
      dashboardChromePresets: Record<string, Record<string, string>>;
    };
    return module.dashboardChromePresets;
  });
  const markup = () =>
    page.evaluate(
      () =>
        document
          .querySelector('war-dashboard-layout')!
          .shadowRoot!.querySelectorAll('*').length,
    );
  const count = await markup();
  const looks = new Set<string>();
  for (const name of ['flat', 'outlined', 'elevated', 'ghost']) {
    await set(page, { tokens: presets[name]! });
    await page.waitForTimeout(50);
    looks.add(
      (
        await Promise.all(
          ['background-color', 'border-top-color', 'box-shadow'].map((p) =>
            style(page, tileA, p)(),
          ),
        )
      ).join(),
    );
    expect(await markup()).toBe(count);
  }
  expect(looks.size).toBe(4);
  await tile(page, 'a').focus();
  await expect.poll(style(page, tileA, 'outline-style')).toBe('solid');
});

test('a taller header leaves less body, and density scales it and is announced (F04, F10)', async ({
  page,
}) => {
  await mount(page, { editable: true });
  const height = async (part: string) =>
    (await page.locator(`${tileA} ${part}`).boundingBox())!.height;
  const body = await height('.body');
  await set(page, { tokens: { '--war-dash-header-height': '64px' } });
  await expect.poll(() => height('header')).toBeGreaterThanOrEqual(64);
  expect(await height('.body')).toBeLessThan(body);
  await set(page, { tokens: {} });
  const sizes: number[] = [];
  for (const density of ['compact', 'normal', 'spacious']) {
    await set(page, { density });
    await page.waitForTimeout(50);
    sizes.push(await height('header'));
    expect(await height('.grip')).toBeGreaterThanOrEqual(24);
    expect(await height('.handle')).toBeGreaterThanOrEqual(24);
  }
  expect(sizes[0]!).toBeLessThan(sizes[2]!);
  expect(
    (await seen(page, 'war-density-change')).length,
  ).toBeGreaterThanOrEqual(2);
});

test('handles show on focus in hover mode, and never mode keeps keyboard resizing (F05)', async ({
  page,
}) => {
  await mount(page, { editable: true, handleVisibility: 'hover' });
  await page.mouse.move(0, 600);
  await expect.poll(style(page, `${tileA} .grip`, 'opacity')).toBe('0');
  await tile(page, 'a').focus();
  await expect.poll(style(page, `${tileA} .grip`, 'opacity')).toBe('1');
  await set(page, { handleVisibility: 'never' });
  await expect(page.locator(`${tileA} .handle`)).toBeHidden();
  const width = async () => (await tile(page, 'a').boundingBox())!.width;
  const before = await width();
  await page.keyboard.press(' ');
  await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press(' ');
  await expect.poll(width).toBeLessThan(before);
});

test('a custom theme extends its base, is announced once and exports only dashboard tokens (F07, F19)', async ({
  page,
}) => {
  await mount(page);
  const css = await page.evaluate(async () => {
    const path = '/bundled-app/dashboard-themes.js';
    const themes = await import(/* @vite-ignore */ path);
    themes.setDashboardTheme(
      themes.createDashboardTheme('brand', {
        extends: 'dark',
        tokens: { '--war-dash-radius-tile': '17px' },
      }),
    );
    return themes.formatDashboardTheme('brand') as string;
  });
  await set(page, { theme: 'brand' });
  await expect.poll(style(page, tileA, 'border-top-left-radius')).toBe('17px');
  await expect.poll(style(page, '.base', 'color-scheme')).toBe('dark');
  for (const line of css.split('\n').slice(1, -1))
    expect(line.trim()).toMatch(/^--war-dash-/);
  await page.evaluate(() => {
    const el = document.querySelector('war-dashboard-layout')!;
    el.setTheme('light');
    el.setTheme('light');
  });
  await expect.poll(style(page, '.base', 'color-scheme')).toBe('light');
  expect((await seen(page, 'war-theme-change')).length).toBe(1);
});

test('auto follows the system scheme and contrast, and says so (F08, F09)', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await mount(page, { theme: 'auto', highContrastAuto: true });
  const resolved = () =>
    page.evaluate(
      () => document.querySelector('war-dashboard-layout')!.resolvedTheme,
    );
  await expect.poll(resolved).toBe('light');
  await expect.poll(style(page, '.base', 'color-scheme')).toBe('light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(resolved).toBe('dark');
  await expect
    .poll(async () => (await seen(page, 'war-theme-change')).at(-1)?.['source'])
    .toBe('system');
  // Firefox's emulation sends no change event for contrast, only for the scheme.
  await page.emulateMedia({ contrast: 'more' });
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(resolved).toBe('high-contrast');
  await tile(page, 'a').focus();
  await expect.poll(style(page, tileA, 'outline-style')).toBe('double');
});

test('forced colours keep the edge and the focus outline (F09, F16)', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'WebKit has no forced colours');
  await page.emulateMedia({ forcedColors: 'active' });
  await mount(page, { editable: true });
  await tile(page, 'a').focus();
  await expect.poll(style(page, tileA, 'outline-style')).toBe('solid');
  await expect.poll(style(page, tileA, 'border-top-style')).toBe('solid');
});

test('the drop preview sits where the panel lands (F06)', async ({ page }) => {
  await mount(page, { editable: true });
  await tile(page, 'a').focus();
  await page.keyboard.press(' ');
  await page.keyboard.press('ArrowDown');
  await expect.poll(style(page, '.placeholder', 'position')).toBe('absolute');
  await page.waitForTimeout(400);
  const preview = await page.locator('.placeholder').boundingBox();
  await page.keyboard.press(' ');
  await page.waitForTimeout(400);
  expect(await tile(page, 'a').boundingBox()).toEqual(preview);
});

test('an unstyled panel still resizes by its handle (F21)', async ({
  page,
}) => {
  await mount(page, { editable: true, unstyled: true });
  await page.waitForFunction(() =>
    document
      .querySelector('war-dashboard-layout')!
      .shadowRoot!.adoptedStyleSheets.some((sheet) =>
        [...sheet.cssRules].some((r) => r.cssText.includes('.placeholder')),
      ),
  );
  const width = async () => (await tile(page, 'a').boundingBox())!.width;
  const before = await width();
  const handle = (await page.locator(`${tileA} .handle`).boundingBox())!;
  expect(handle.width).toBeGreaterThanOrEqual(24);
  await page.mouse.move(
    handle.x + handle.width - 4,
    handle.y + handle.height - 4,
  );
  await page.mouse.down();
  await page.mouse.move(handle.x - 120, handle.y + handle.height - 4, {
    steps: 8,
  });
  await page.mouse.up();
  await expect.poll(width).toBeLessThan(before);
});
