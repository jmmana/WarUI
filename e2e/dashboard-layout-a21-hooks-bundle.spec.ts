/** State hooks, slots, parts and styling options of the dashboard (DASH-A21 F11-F23), bundled. */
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

test('state attributes are set before the start event and cleared after the end (F12)', async ({
  page,
}) => {
  await mount(page, { editable: true });
  await expect(page.locator('.grid')).toHaveAttribute('data-edit-mode', /.*/);
  await tile(page, 'a').focus();
  await page.keyboard.press(' ');
  await expect(tile(page, 'a')).toHaveAttribute('data-dragging', '');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(tile(page, 'a')).not.toHaveAttribute('data-dragging');
  expect((await seen(page, 'war-drag-start'))[0]!['dragging']).toBe(true);
  expect((await seen(page, 'war-drag-end'))[0]!['dragging']).toBe(false);
  await page.mouse.click(900, 500);
  await expect(tile(page, 'a')).not.toHaveAttribute('data-focus-visible');
  await tile(page, 'b').click();
  await expect(tile(page, 'b')).toBeFocused();
  await expect(tile(page, 'b')).not.toHaveAttribute('data-focus-visible');
});

test('a custom header drags the panel and names it, and every slot shows (F13)', async ({
  page,
}) => {
  await mount(
    page,
    { editable: true },
    '<div slot="header-a"><b data-title>Sales</b> <span data-drag-handle style="display:inline-block;width:40px;height:24px">::</span></div>' +
      '<button slot="actions-a">Act</button><i slot="grip-b">=</i><em slot="placeholder">Here</em>',
  );
  await expect(tile(page, 'a')).toHaveAttribute('aria-label', 'Sales');
  await expect(page.getByRole('button', { name: 'Act' })).toBeVisible();
  await expect(page.getByText('=')).toBeVisible();
  await page.waitForFunction(() =>
    document
      .querySelector('war-dashboard-layout')!
      .shadowRoot!.adoptedStyleSheets.some((sheet) =>
        [...sheet.cssRules].some((r) => r.cssText.includes('.placeholder')),
      ),
  );
  const top = (await tile(page, 'a').boundingBox())!.y;
  const handle = (await page.locator('[data-drag-handle]').boundingBox())!;
  await page.mouse.move(handle.x + 8, handle.y + 8);
  await page.mouse.down();
  await page.mouse.move(handle.x + 8, handle.y + 200, { steps: 8 });
  await expect(page.getByText('Here')).toBeVisible();
  await page.mouse.up();
  await expect
    .poll(async () => (await tile(page, 'a').boundingBox())!.y)
    .toBeGreaterThan(top);
});

test('one drag from a grip that holds a handle, none from a button of the header (F13)', async ({
  page,
}) => {
  await mount(
    page,
    { editable: true },
    '<i slot="grip-a" data-drag-handle>grip</i>' +
      '<div slot="header-b" data-drag-handle><b data-title>Title</b><button>Act</button></div>',
  );
  await expect(tile(page, 'b')).toHaveAttribute('aria-label', 'Title');
  await page.waitForFunction(() =>
    document
      .querySelector('war-dashboard-layout')!
      .shadowRoot!.adoptedStyleSheets.some((sheet) =>
        [...sheet.cssRules].some((r) => r.cssText.includes('.placeholder')),
      ),
  );
  const press = async (text: string) => {
    await page.getByText(text, { exact: true }).hover();
    await page.mouse.down();
    await page.mouse.up();
  };
  const starts = async () => (await seen(page, 'war-drag-start')).length;
  await press('grip');
  expect(await starts()).toBe(1);
  await press('Act');
  expect(await starts()).toBe(1);
  await press('Title');
  expect(await starts()).toBe(2);
  // The header leaves: the panel is named by its own title again.
  await page.evaluate(() =>
    document.querySelector('[slot="header-b"]')!.remove(),
  );
  await expect(tile(page, 'b')).not.toHaveAttribute('aria-label');
  await expect(tile(page, 'b')).toHaveAttribute('aria-labelledby', 't-b');
});

test('a keyboard move past another panel keeps the focus and drops there (F12)', async ({
  page,
}) => {
  await mount(page, { editable: true });
  await tile(page, 'a').focus();
  for (const key of [' ', 'ArrowDown']) await page.keyboard.press(key);
  await expect(tile(page, 'a')).toBeFocused();
  await page.keyboard.press(' ');
  await expect(tile(page, 'a')).not.toHaveAttribute('data-dragging');
});

test('parts, classes and ::part reach the internals, hostile page CSS does not (F11, F23)', async ({
  page,
}) => {
  await page.addStyleTag({
    content:
      'div,header,section,.tile,.title{border:9px solid rgb(255,0,0)!important;margin:30px!important}' +
      'war-dashboard-layout::part(title){letter-spacing:3px}b{color:rgb(0,128,0)}',
  });
  await mount(
    page,
    { partClass: { tile: 'mine' } },
    '<b slot="slot-a">own</b>',
  );
  await expect(tile(page, 'a')).toHaveClass(/war-dash__tile/);
  await expect(tile(page, 'a')).toHaveClass(/mine/);
  await expect(tile(page, 'a')).toHaveAttribute('data-part', 'tile');
  await expect(tile(page, 'a')).toHaveCSS('border-top-width', '1px');
  await expect(page.locator(`${tileA} .title`)).toHaveCSS(
    'letter-spacing',
    '3px',
  );
  await expect(page.locator(`${tileA} .title`)).toHaveCSS('margin-top', '0px');
  await expect(page.locator('b')).toHaveCSS('color', 'rgb(0, 128, 0)');
});

test('the focus ring follows its tokens and reduced motion stops the moves (F16, F17)', async ({
  page,
}) => {
  await mount(page, {
    editable: true,
    tokens: {
      '--war-dash-focus-width': '5px',
      '--war-dash-focus-offset': '3px',
      '--war-dash-focus-style': 'dashed',
      '--war-dash-duration-reflow': '2s',
    },
  });
  await tile(page, 'a').focus();
  await expect.poll(style(page, tileA, 'outline-width')).toBe('5px');
  await expect.poll(style(page, tileA, 'outline-style')).toBe('dashed');
  await expect.poll(style(page, tileA, 'transition-duration')).toContain('2s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const longest = async () =>
    Math.max(
      ...(await style(page, tileA, 'transition-duration')())
        .split(',')
        .map((d) => parseFloat(d) * (d.includes('ms') ? 1 : 1000)),
    );
  await expect.poll(longest).toBeLessThanOrEqual(1);
});

test('cssLayer lets one user class win, also under another prefix (F20)', async ({
  page,
}) => {
  await mount(page, { cssLayer: 'shop', partClass: { tile: 'mine' } });
  await page.evaluate(() => {
    const root = document.querySelector('war-dashboard-layout')!.shadowRoot!;
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('.mine{border-radius:31px}');
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  });
  await expect.poll(style(page, tileA, 'border-top-left-radius')).toBe('31px');
  await expect.poll(style(page, tileA, 'position')).toBe('absolute');
  const layers = await page.evaluate(() =>
    document
      .querySelector('war-dashboard-layout')!
      .shadowRoot!.adoptedStyleSheets.flatMap((sheet) =>
        [...sheet.cssRules].map((r) => r.cssText.split('{')[0]!),
      ),
  );
  expect(layers.join()).toContain('@layer shop.state');
});

test('unstyled drops the looks and keeps places, moves and the browser focus ring (F21)', async ({
  page,
}) => {
  await mount(page, { editable: true, unstyled: true });
  await expect.poll(style(page, tileA, 'box-shadow')).toBe('none');
  await expect.poll(style(page, tileA, 'border-top-left-radius')).toBe('0px');
  await expect
    .poll(style(page, tileA, 'background-color'))
    .toBe('rgba(0, 0, 0, 0)');
  await expect.poll(style(page, tileA, 'position')).toBe('absolute');
  const top = async () => (await tile(page, 'a').boundingBox())!.y;
  const before = await top();
  await tile(page, 'a').focus();
  await expect.poll(style(page, tileA, 'outline-style')).not.toBe('none');
  await page.keyboard.press(' ');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect.poll(top).toBeGreaterThan(before);
});

test('a theme change keeps the panel content mounted (F07)', async ({
  page,
}) => {
  await mount(page, {}, '<div slot="slot-a">own</div>');
  await page.evaluate(() => {
    const node = document.querySelector('[slot="slot-a"]')!;
    Object.assign(window, { kept: [node, node.assignedSlot] });
  });
  for (const theme of ['dark', 'high-contrast', 'light']) {
    await set(page, { theme });
    await expect
      .poll(() =>
        page.evaluate(
          () => document.querySelector('war-dashboard-layout')!.resolvedTheme,
        ),
      )
      .toBe(theme);
    const same = await page.evaluate(() => {
      const [node, slot] = (window as unknown as { kept: Element[] }).kept;
      return node!.isConnected && (node as HTMLElement).assignedSlot === slot;
    });
    expect(same).toBe(true);
  }
});
