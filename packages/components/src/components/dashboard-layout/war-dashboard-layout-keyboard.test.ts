import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardKeyboard } from './dashboard-keyboard.js';
import type {
  DashboardKeyboard,
  DashboardKeyboardOptions,
} from './dashboard-keyboard.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

let keys: DashboardKeyboard | undefined;

afterEach(() => {
  keys?.close();
  document.body.replaceChildren();
});

async function make(options: DashboardKeyboardOptions = {}, edit = false) {
  const el = await makeDashboard({ editable: edit });
  el.items = [
    { id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A', content: 'x' },
    { id: 'b', x: 4, y: 0, w: 4, h: 2, title: 'B', maxW: 5 },
    { id: 'c', x: 0, y: 2, w: 4, h: 2, title: 'C', static: true },
  ];
  await settleDashboard(el);
  keys = createDashboardKeyboard(el, options);
  await settleDashboard(el);
  return el;
}

const tile = (el: WarDashboardLayout, id: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`.tile[data-id="${id}"]`)!;

async function press(
  el: WarDashboardLayout,
  id: string,
  key: string,
  init: KeyboardEventInit = {},
) {
  tile(el, id).focus();
  tile(el, id).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    }),
  );
  await settleDashboard(el);
}

const getEvents = (el: WarDashboardLayout, type: string) => {
  const list: unknown[] = [];
  el.addEventListener(type, (e) => list.push((e as CustomEvent).detail));
  return list;
};

describe('dashboard keyboard rules', () => {
  it('keeps one tab stop and follows the arrows', async () => {
    const el = await make({ initialFocusPanelId: 'b' });
    expect([...el.shadowRoot!.querySelectorAll('.tile[tabindex="0"]')]).toEqual(
      [tile(el, 'b')],
    );
    await press(el, 'a', 'ArrowDown');
    expect(el.shadowRoot!.activeElement).toBe(tile(el, 'c'));
    await press(el, 'c', 'Home', { ctrlKey: true });
    expect(el.shadowRoot!.activeElement).toBe(tile(el, 'a'));
    keys!.applyRemoval('a');
    await settleDashboard(el);
    expect(el.shadowRoot!.activeElement).toBe(tile(el, 'b'));
  });

  it('grabs, moves, resizes to the limit, cancels and drops', async () => {
    const el = await make({}, true);
    const changes = getEvents(el, 'war-layout-change');
    const refused = getEvents(el, 'war-action-refused');
    await press(el, 'b', 'Enter');
    expect(keys!.isGrabbed('b')).toBe(true);
    await press(el, 'b', 'ArrowRight');
    await press(el, 'b', 'Escape');
    expect(el.getPanel('b')!.x).toBe(4);
    expect(changes).toEqual([]);
    await press(el, 'b', 'Enter');
    await press(el, 'b', 'ArrowRight');
    await press(el, 'b', 'ArrowRight', { shiftKey: true });
    await press(el, 'b', 'ArrowRight', { shiftKey: true });
    await press(el, 'b', 'Enter');
    expect(el.getPanel('b')).toMatchObject({ x: 5, w: 5 });
    expect(changes).toHaveLength(1);
    expect(refused).toMatchObject([{ reason: 'limit' }]);
    await press(el, 'c', 'Enter');
    expect(refused.at(-1)).toMatchObject({ reason: 'static' });
  });

  it('reorders in one column and follows right-to-left', async () => {
    const el = await make({ rtlArrowMapping: 'visual' }, true);
    Object.assign(el, { stackBelow: 'md', containerWidth: 320 });
    await settleDashboard(el);
    const reorders = getEvents(el, 'war-panel-reorder');
    await press(el, 'b', 'Enter');
    await press(el, 'b', 'ArrowUp');
    await press(el, 'b', 'Enter');
    expect(reorders).toMatchObject([{ id: 'b', position: 1 }]);
    expect(el.getPanel('b')!.y).toBeLessThan(el.getPanel('a')!.y);
    Object.assign(el, { containerWidth: 1200 });
    el.style.direction = 'rtl';
    el.requestUpdate();
    await settleDashboard(el);
    expect((el as unknown as { direction: string }).direction).toBe('rtl');
    // Left on screen is the next column in right-to-left.
    await press(el, 'b', 'Home');
    await press(el, 'b', 'ArrowLeft');
    expect(el.shadowRoot!.activeElement).not.toBe(tile(el, 'b'));
  });

  it('toggles edit mode, remaps keys and opens content, menu and maximize', async () => {
    const el = await make();
    expect(keys!.setShortcuts({ toggleEdit: 'Alt+l', remove: 'Tab' })).toEqual([
      'remove: Tab',
    ]);
    await press(el, 'a', 'l', { altKey: true });
    expect(el.editable).toBe(true);
    await press(el, 'a', 'F10', { shiftKey: true });
    expect(el.shadowRoot!.querySelector('[role="menu"]')).not.toBeNull();
    keys!.closeMenu();
    expect(keys!.openMaximized('a')).toBe(true);
    expect(tile(el, 'b').hasAttribute('inert')).toBe(true);
    await press(el, 'a', 'Escape');
    expect(keys!.maximizedPanelId).toBe('');
    expect(keys!.focusPanel('none')).toBe(false);
    keys!.createPanel({ id: 'd', x: 8, y: 0, w: 4, h: 2, title: 'D' });
    await settleDashboard(el);
    expect(el.shadowRoot!.activeElement).toBe(tile(el, 'd'));
  });
});
