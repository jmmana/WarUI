/** DASH-A09 overlay, lock indicator, session, stored layout, content and announcements, bundled. */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

const HEAD =
  '<style>body{padding:40px}war-dashboard-layout{display:block;width:960px}</style>';

type Editing = {
  applyMode(mode: string): Promise<boolean>;
  serialize(): unknown;
  restore(input: unknown): { ok: boolean };
  isDirty: boolean;
};

async function mount(page: Page) {
  await open(page, HEAD);
  await page.evaluate(async () => {
    const el = document.createElement('war-dashboard-layout') as HTMLElement & {
      items: unknown[];
    };
    el.items = [
      { id: 'a', title: 'Sales', x: 0, y: 0, w: 4, h: 2 },
      { id: 'b', title: 'Orders', x: 4, y: 0, w: 4, h: 2, draggable: false },
    ];
    const input = document.createElement('input');
    input.slot = 'slot-a';
    input.setAttribute('aria-label', 'Filter');
    el.append(input);
    document.body.replaceChildren(el);
    const url = '/bundled-app/dashboard-editing.js';
    const module = await import(/* @vite-ignore */ url);
    const editing = module.createDashboardEditing(el, {
      editOverlay: { style: 'cells' },
      lockIndicator: {},
      session: {},
      announcer: {},
      renderEditContent: () => 'Panel settings',
    });
    Object.assign(window, { editing, el });
  });
  await expect(tile(page, 'a')).toBeVisible();
}

const applyMode = (page: Page, mode: string) =>
  page.evaluate(
    (to) => (window as unknown as { editing: Editing }).editing.applyMode(to),
    mode,
  );

test('overlay cells line up with the panels, only in edit mode (F07)', async ({
  page,
}) => {
  await mount(page);
  const cells = page.locator('.war-cells');
  await expect(cells).toHaveCount(0);
  await applyMode(page, 'edit');
  // 960 px is the 8-column size: one cell per column in use.
  await expect(
    page.locator('war-dashboard-layout').locator('.grid'),
  ).toHaveAttribute('aria-colcount', '8');
  await expect(cells.locator('i')).toHaveCount(8);
  await expect(cells).toHaveCSS('pointer-events', 'none');
  const panel = (await tile(page, 'b').boundingBox())!;
  // Panel b takes columns 4 to 6 of the 8.
  const first = (await cells.locator('i').nth(3).boundingBox())!;
  const last = (await cells.locator('i').nth(5).boundingBox())!;
  expect(Math.abs(first.x - panel.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(first.y - panel.y)).toBeLessThanOrEqual(1);
  expect(
    Math.abs(last.x + last.width - panel.x - panel.width),
  ).toBeLessThanOrEqual(1);
});

test('mark, content, focus and announcements across modes (F10, F14, F22)', async ({
  page,
}) => {
  await mount(page);
  const input = page.getByRole('textbox', { name: 'Filter' });
  await input.fill('north');
  await input.focus();
  await applyMode(page, 'edit');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('north');
  await expect(
    tile(page, 'a').locator('.war-edit-content, slot[name="edit-a"]'),
  ).toHaveCount(1);
  await expect(page.getByText('Panel settings').first()).toBeVisible();
  const mark = page.getByRole('img', { name: 'Locked: cannot move' });
  await expect(mark).toBeVisible();
  await mark.focus();
  await expect(mark.locator('.war-lock-tip')).toBeVisible();
  await expect(page.locator('[data-war-live-region="polite"]')).toHaveText(
    'Edit mode on. Panels: 2. Locked: 1.',
  );
  await applyMode(page, 'view');
  await expect(mark).toHaveCount(0);
  await expect(page.getByText('Panel settings')).toHaveCount(0);
  await expect(input).toHaveValue('north');
});

test('cancel restores, and a stored layout reads back (F17, F21)', async ({
  page,
}) => {
  await mount(page);
  await applyMode(page, 'edit');
  const result = await page.evaluate(async () => {
    const { editing, el } = window as unknown as {
      editing: Editing;
      el: HTMLElement & {
        updateComplete: Promise<unknown>;
        resizeItem(id: string, w: number, h: number): boolean;
        revertEdit(): void;
      };
    };
    const before = JSON.stringify(editing.serialize());
    el.resizeItem('a', 3, 3);
    await el.updateComplete;
    const dirty = editing.isDirty;
    el.revertEdit();
    await el.updateComplete;
    const isBack = JSON.stringify(editing.serialize()) === before;
    const read = editing.restore(before).ok;
    await el.updateComplete;
    return {
      dirty,
      isBack,
      read,
      isSame: JSON.stringify(editing.serialize()) === before,
    };
  });
  expect(result).toEqual({
    dirty: true,
    isBack: true,
    read: true,
    isSame: true,
  });
});
