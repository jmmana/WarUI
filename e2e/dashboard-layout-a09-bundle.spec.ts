/**
 * DASH-A09 in the bundled element: what a mode switch or a lock takes away from
 * a running drag, and what a drag never starts from.
 */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

interface Dashboard extends HTMLElement {
  items: unknown[];
  editable: boolean;
  setMode(mode: string): boolean;
  getLayout(): { id: string; x: number; y: number; locked?: boolean }[];
  setLayout(layout: unknown[]): void;
  beginEdit(): void;
  revertEdit(): void;
  toggleLock(id: string): void;
  moveItem(id: string, x: number, y: number): boolean;
  isDirty: boolean;
}

const ITEMS = [
  { id: 'a', title: 'Sales', x: 0, y: 0, w: 4, h: 2 },
  { id: 'b', title: 'Orders', x: 4, y: 0, w: 4, h: 2 },
];

async function mount(page: Page, light = '') {
  await open(page);
  await page.evaluate(
    async ({ items, light }) => {
      const el = document.createElement('war-dashboard-layout') as Dashboard;
      el.style.display = 'block';
      el.items = items;
      el.editable = true;
      el.innerHTML = light;
      const seen: unknown[] = [];
      el.addEventListener('war-drag-end', (e) =>
        seen.push((e as CustomEvent).detail),
      );
      Object.assign(window, { el, seen });
      document.body.append(el);
    },
    { items: ITEMS, light },
  );
  // The pointer part has loaded once its styles place the guides.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const root = document.querySelector('war-dashboard-layout')!.shadowRoot!;
        return [...root.adoptedStyleSheets].some((sheet) =>
          [...sheet.cssRules].some((r) => r.cssText.includes('.placeholder')),
        );
      }),
    )
    .toBe(true);
}

const run = <T>(page: Page, body: (el: Dashboard) => T) =>
  page.evaluate(`(${body})(window.el)`) as Promise<Awaited<T>>;

/** Presses on `target` and moves the pointer down without releasing. */
async function hold(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  await page.mouse.move(box.x + 4, box.y + 4);
  await page.mouse.down();
  await page.mouse.move(box.x + 4, box.y + 300, { steps: 6 });
}

test('a drag in progress is cancelled when the mode changes to view', async ({
  page,
}) => {
  await mount(page);
  await hold(page, '.tile[data-id="a"] .grip');
  await expect(tile(page, 'a')).toHaveAttribute('data-dragging', '');
  const placeholder = page.locator('.placeholder');
  expect((await placeholder.boundingBox())!.height).toBeGreaterThan(50);
  await run(page, (el) => el.setMode('view'));
  await expect(placeholder).toHaveCount(0);
  await expect(tile(page, 'a')).not.toHaveAttribute('data-dragging');
  await page.mouse.up();
  expect(await page.evaluate('window.seen')).toEqual([
    { id: 'a', cancelled: true },
  ]);
  expect(await run(page, (el) => el.getLayout()[0]!.y)).toBe(0);
});

test('a revert, a move back and a saved layout keep the lock flags', async ({
  page,
}) => {
  await mount(page);
  const result = await run(page, async (el) => {
    el.beginEdit();
    el.moveItem('a', 0, 4);
    el.moveItem('a', 0, 0);
    const moved = el.isDirty;
    el.toggleLock('b');
    await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const saved = el.getLayout();
    let sent: boolean | undefined;
    el.addEventListener('war-edit-revert', (e) => {
      sent = Boolean((e as CustomEvent).detail.layout[1].locked);
    });
    el.revertEdit();
    await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const reverted = Boolean(el.getLayout()[1]!.locked);
    el.setLayout(saved);
    return [moved, sent, reverted, Boolean(el.getLayout()[1]!.locked)];
  });
  expect(result).toEqual([false, false, false, true]);
});

for (const value of ['', 'plaintext-only', 'false'])
  test(`contenteditable="${value}" inside a drag handle`, async ({ page }) => {
    await mount(
      page,
      `<div slot="header-a" data-drag-handle><span id="field" contenteditable="${value}">Sales</span></div>`,
    );
    await hold(page, '#field');
    await expect(page.locator('.placeholder')).toHaveCount(
      value === 'false' ? 1 : 0,
    );
    await page.mouse.up();
  });

test('a grabbed panel still moves by the accelerated step', async ({ page }) => {
  await mount(page);
  await tile(page, 'a').focus();
  await page.keyboard.press('Space');
  await expect(tile(page, 'a')).toHaveAttribute('data-selected', '');
  await page.keyboard.press('Control+ArrowDown');
  await expect(page.locator('.placeholder')).toHaveCount(1);
  await page.keyboard.press('Space');
  await expect(tile(page, 'a')).toBeFocused();
  expect(await run(page, (el) => el.getLayout().find((p) => p.id === 'a')!.y)).toBe(4);
});
