/** DASH-A10 keyboard rules and focus with real keys, on the bundled element. */
import { expect, test } from '@playwright/test';
import { tile } from './dashboard-layout-a21-app.js';
import {
  expectSentences,
  getRing,
  mount,
  place,
  press,
  spoken,
} from './dashboard-layout-a10-keyboard-app.js';

test('one Tab stop, arrows between panels, visible ring (F01, F02, F04)', async ({
  page,
}) => {
  await mount(page);
  for (const [key, id] of [
    ['ArrowRight', 'b'],
    ['ArrowLeft', 'a'],
    ['ArrowDown', 'c'],
  ] as const) {
    await press(page, key);
    await expect(tile(page, id)).toBeFocused();
    await expect(page.locator('.tile[tabindex="0"]')).toHaveCount(1);
    const ring = await getRing(tile(page, id));
    expect(ring.style).not.toBe('none');
    expect(ring.width).toBeGreaterThanOrEqual(2);
    expect(ring.isClipped).toBe(false);
  }
  await press(page, 'Tab');
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
  await press(page, 'Shift+Tab');
  await expect(tile(page, 'c')).toBeFocused();
  await press(page, 'Shift+Tab');
  await expect(page.getByRole('button', { name: 'Before' })).toBeFocused();
  await expectSentences(page);
});

test('pick up, move, drop, cancel and resize (F06, F07, F08)', async ({
  page,
}) => {
  await mount(page);
  await press(page, 'Control+Alt+E', 'ArrowRight', 'Space', 'ArrowRight');
  await expect(spoken(page)).toContainText('Orders: column 5 of 8');
  await expectSentences(page);
  await press(page, 'Space');
  await expect.poll(() => place(page, 'b')).toEqual([4, 0, 2, 2]);
  await expect(tile(page, 'b')).toBeFocused();
  await press(page, 'Space', 'ArrowLeft', 'Escape');
  await expect(spoken(page)).toContainText('cancelled');
  await expect.poll(() => place(page, 'b')).toEqual([4, 0, 2, 2]);
  await expect(tile(page, 'b')).toBeFocused();
  await press(page, 'Shift+ArrowLeft');
  await expect.poll(() => place(page, 'b')).toEqual([4, 0, 1, 2]);
  await press(page, 'Shift+ArrowDown');
  await expect.poll(() => place(page, 'b')).toEqual([4, 0, 1, 3]);
  await expect(tile(page, 'b')).toBeFocused();
  await expectSentences(page);
});

test('content is entered and left without a trap (F11)', async ({ page }) => {
  await mount(page);
  const input = page.getByRole('textbox', { name: 'Filter' });
  await press(page, 'Enter');
  await expect(input).toBeFocused();
  await press(page, 'n', 'ArrowLeft', 'Home', 'a');
  await expect(input).toHaveValue('an');
  await press(page, 'Escape');
  await expect(tile(page, 'a')).toBeFocused();
  await press(page, 'F2', 'Tab');
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
  await expectSentences(page);
});

test('focus moves on after a panel is removed (F13)', async ({ page }) => {
  await mount(page);
  await press(page, 'Control+Alt+E', 'ArrowRight', 'Delete');
  await expect(tile(page, 'b')).toHaveCount(0);
  await expect(page.locator('.tile:focus')).toHaveCount(1);
  await expect(page.locator('.tile[tabindex="0"]')).toHaveCount(1);
  await expectSentences(page);
});

test('maximize keeps the focus inside and returns it (F14)', async ({
  page,
}) => {
  await mount(page);
  await press(page, 'Control+Shift+M');
  await expect(tile(page, 'a')).toHaveAttribute('role', 'dialog');
  const restore = page.getByRole('button', { name: 'Restore panel' });
  await expect(restore).toBeInViewport({ ratio: 1 });
  for (const key of [
    'Tab',
    'Tab',
    'Tab',
    'Tab',
    'Shift+Tab',
    'Shift+Tab',
    'Shift+Tab',
  ]) {
    await press(page, key);
    const isInside = await tile(page, 'a').evaluate((node) => {
      const host = (node.getRootNode() as ShadowRoot).host;
      const own = (node.getRootNode() as ShadowRoot).activeElement;
      return own ? node.contains(own) : host.contains(document.activeElement);
    });
    expect(isInside, key).toBe(true);
  }
  await expectSentences(page);
  await press(page, 'Escape');
  await expect(restore).toHaveCount(0);
  await expect(tile(page, 'a')).toBeFocused();
});

test('the panel menu opens and closes by key, in the viewport (F19)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1060, height: 420 });
  await mount(page);
  await press(page, 'ArrowDown', 'Shift+F10');
  const menu = page.getByRole('menu');
  await expect(menu).toBeInViewport({ ratio: 1 });
  await expect(menu.getByRole('menuitem').first()).toBeFocused();
  await press(page, 'ArrowDown');
  await expect(menu.getByRole('menuitem').nth(1)).toBeFocused();
  await expectSentences(page);
  await press(page, 'Escape');
  await expect(menu).toHaveCount(0);
  await expect(tile(page, 'c')).toBeFocused();
});
