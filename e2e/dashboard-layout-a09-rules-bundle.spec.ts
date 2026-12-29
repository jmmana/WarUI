/**
 * DASH-A09 P0 rows in the bundled element: the read-only view, what never
 * drags, and the opt-in editing rules.
 */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

interface Dashboard extends HTMLElement {
  items: unknown[];
  editable: boolean;
  containerWidth: number;
  setMode(mode: string): boolean;
  getLayout(): { id: string; x: number; y: number; w: number; h: number }[];
}

const ITEMS = [
  { id: 'a', title: 'Sales', x: 0, y: 0, w: 4, h: 2, content: 'Sales body' },
  { id: 'b', title: 'Orders', x: 4, y: 0, w: 4, h: 2 },
];

interface Setup {
  items?: unknown[];
  light?: string;
  /** Source of the options of `createDashboardEditing`; none when absent. */
  rules?: string;
}

async function mount(page: Page, { items = ITEMS, light, rules }: Setup = {}) {
  await open(page);
  await page.evaluate(
    async ({ items, light, rules }) => {
      const el = document.createElement('war-dashboard-layout') as Dashboard;
      el.style.display = 'block';
      el.items = items;
      el.innerHTML = light ?? '';
      document.body.append(el);
      const app = window as unknown as Record<string, unknown>;
      app['el'] = el;
      app['denied'] = [];
      el.addEventListener('war-permission-denied', (e) =>
        (app['denied'] as unknown[]).push((e as CustomEvent).detail),
      );
      if (rules) {
        const url = '/bundled-app/dashboard-editing.js';
        const module = await import(/* @vite-ignore */ url);
        app['editing'] = module.createDashboardEditing(
          el,
          new Function(`return (${rules})`)(),
        );
      }
    },
    { items, light, rules },
  );
}

const run = <T>(page: Page, body: (el: Dashboard) => T) =>
  page.evaluate(`(${body})(window.el)`) as Promise<Awaited<T>>;

async function edit(page: Page) {
  await run(page, (el) => el.setMode('edit'));
  await expect
    .poll(() =>
      run(page, (el) =>
        [...el.shadowRoot!.adoptedStyleSheets].some((sheet) =>
          [...sheet.cssRules].some((r) => r.cssText.includes('.placeholder')),
        ),
      ),
    )
    .toBe(true);
}

/** Drags from the middle of `selector` by a distance, and releases. */
async function drag(page: Page, selector: string, dx: number, dy: number) {
  const box = (await page.locator(selector).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 8 });
  await page.mouse.up();
}

const at = (page: Page, id: string) =>
  page.evaluate(
    (id) => {
      const el = (window as unknown as { el: Dashboard }).el;
      const found = el.getLayout().find((p) => p.id === id)!;
      return [found.x, found.y, found.w, found.h];
    },
    id,
  );

test('view mode renders nothing to drag and leaves the page alone', async ({
  page,
}) => {
  await mount(page);
  await expect(tile(page, 'a')).toBeVisible();
  await expect(page.locator('.handle')).toHaveCount(0);
  await expect(page.locator('.grip').first()).toBeHidden();
  const styles = await run(page, (el) => {
    const header = el.shadowRoot!.querySelector('header')!;
    const style = getComputedStyle(header);
    const range = document.createRange();
    range.selectNodeContents(el.shadowRoot!.querySelector('.body')!);
    return [
      style.cursor,
      style.touchAction,
      getComputedStyle(header.parentElement!).touchAction,
      style.userSelect || style.getPropertyValue('-webkit-user-select'),
      range.toString().includes('Sales body'),
    ];
  });
  expect(styles.slice(0, 3)).toEqual(['auto', 'auto', 'auto']);
  expect(styles[3]).not.toBe('none');
  expect(styles[4]).toBe(true);
  await drag(page, '.tile[data-id="a"] header', 0, 300);
  expect(await at(page, 'a')).toEqual([0, 0, 4, 2]);
});

test('a control inside a drag handle never drags, in a shadow root too', async ({
  page,
}) => {
  await mount(page, {
    light:
      '<div slot="header-a" data-drag-handle><input id="field" size="4"><span id="host"></span><span id="text">grab</span></div>',
  });
  await run(page, (el) => {
    const root = el.querySelector('#host')!.attachShadow({ mode: 'open' });
    root.innerHTML = '<input id="deep" size="4">';
  });
  await edit(page);
  await drag(page, '#field', 0, 300);
  await drag(page, '#deep', 0, 300);
  expect(await at(page, 'a')).toEqual([0, 0, 4, 2]);
  await drag(page, '#text', 0, 300);
  expect((await at(page, 'a'))[1]).toBeGreaterThan(0);
});

test('canEdit keeps a role out of edit mode and says so', async ({ page }) => {
  await mount(page, { rules: '{ permissions: { canEdit: () => false } }' });
  expect(await run(page, (el) => el.setMode('edit'))).toBe(false);
  await run(page, (el) => void (el.editable = true));
  await expect.poll(() => run(page, (el) => el.editable)).toBe(false);
  expect(await page.evaluate('window.denied')).toContainEqual({
    action: 'enterEdit',
  });
});

test('a default keeps every panel unresizable but the one that says otherwise', async ({
  page,
}) => {
  await mount(page, {
    items: [ITEMS[0]!, { ...ITEMS[1]!, resizable: true }],
    rules: '{ defaults: { resizable: false } }',
  });
  await edit(page);
  await expect(tile(page, 'a').locator('.handle')).toHaveCount(0);
  await expect(tile(page, 'b').locator('.handle')).toHaveCount(1);
});

test('a default keeps a panel from being dragged; another still pushes it', async ({
  page,
}) => {
  await mount(page, {
    items: [ITEMS[0]!, { ...ITEMS[1]!, draggable: true }],
    rules: '{ defaults: { draggable: false } }',
  });
  await edit(page);
  await expect(tile(page, 'a').locator('.grip')).toBeDisabled();
  await expect(tile(page, 'a').locator('.handle')).toHaveCount(1);
  const width = (await tile(page, 'a').boundingBox())!.width;
  await drag(page, '.tile[data-id="b"] .grip', -width, 0);
  expect((await at(page, 'b'))[0]).toBe(0);
  expect((await at(page, 'a'))[1]).toBeGreaterThan(0);
});

test('a narrower breakpoint still narrows a panel that is not resizable', async ({
  page,
}) => {
  await mount(page, {
    items: [{ id: 'a', x: 0, y: 0, w: 12, h: 2, resizable: false }],
  });
  await run(page, (el) => void (el.containerWidth = 400));
  await expect.poll(async () => (await at(page, 'a'))[2]).toBeLessThan(12);
});

for (const [rules, goesBack] of [
  ['{}', true],
  ["{ dropOnStatic: 'nearest' }", false],
] as const)
  test(`a drop on a static panel with ${rules}`, async ({ page }) => {
    await mount(page, {
      items: [ITEMS[0]!, { ...ITEMS[1]!, static: true }],
      rules,
    });
    await edit(page);
    const width = (await tile(page, 'a').boundingBox())!.width;
    await drag(page, '.tile[data-id="a"] .grip', width, 0);
    expect(await at(page, 'b')).toEqual([4, 0, 4, 2]);
    const [x, y] = await at(page, 'a');
    expect(x === 0 && y === 0).toBe(goesBack);
  });
