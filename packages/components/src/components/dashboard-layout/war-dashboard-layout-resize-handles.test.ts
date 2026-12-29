import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  pointerEvent,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

const handles = (el: WarDashboardLayout, id: string) =>
  [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>(
      `.tile[data-id="${id}"] .handle:not([hidden])`,
    ),
  ].map((handle) => handle.dataset['edge'] ?? 'se');

/** Drags the start edge of panel `b` (columns 4 to 8 of 12) by some pixels. */
async function pull(el: WarDashboardLayout, dx: number): Promise<number[]> {
  const handle = el.shadowRoot!.querySelector<HTMLElement>(
    '.tile[data-id="b"] .handle[data-edge="w"]',
  )!;
  handle.dispatchEvent(pointerEvent('pointerdown', 500, 10));
  handle.dispatchEvent(pointerEvent('pointermove', 500 + dx, 10));
  handle.dispatchEvent(pointerEvent('pointerup', 500 + dx, 10));
  await settleDashboard(el);
  const { x, w } = el.getPanel('b')!;
  return [x, w];
}

describe('war-dashboard-layout resize handles', () => {
  it('renders each asked handle once, and a panel overrides the element', async () => {
    const el = await makeDashboard({
      editable: true,
      resizeHandles: ['se', 'w', 'w'],
    });
    el.updateItem('b', { resizeHandles: ['s'] });
    await settleDashboard(el);
    expect(handles(el, 'a')).toEqual(['se', 'w']);
    expect(handles(el, 'b')).toEqual(['s']);
    el.updateItem('b', { resizeHandles: undefined });
    await settleDashboard(el);
    expect(handles(el, 'b')).toEqual(['se', 'w']);
  });

  it('keeps the other edge where it is when the start edge is dragged', async () => {
    const el = await makeDashboard({ editable: true, resizeHandles: ['w'] });
    expect(await pull(el, 200)).toEqual([6, 2]);
    expect(await pull(el, -200)).toEqual([4, 4]);
  });

  it('stops at the width limits', async () => {
    const el = await makeDashboard({ editable: true, resizeHandles: ['w'] });
    el.updateItem('b', { minW: 3, maxW: 5 });
    await settleDashboard(el);
    expect(await pull(el, 300)).toEqual([5, 3]);
    expect(await pull(el, -500)).toEqual([3, 5]);
  });

  it('pushes a neighbour it grows over, in right-to-left too', async () => {
    const el = await makeDashboard({ editable: true, resizeHandles: ['w'] });
    // jsdom does not turn `dir` into a computed direction.
    el.style.direction = 'rtl';
    el.requestUpdate();
    await settleDashboard(el);
    // The start edge is on the right: pulling it right takes columns from `a`.
    const [x, w] = await pull(el, 200);
    expect(x! + w!).toBe(8);
    expect(w).toBeGreaterThan(4);
    expect(el.getPanel('a')!.y).toBeGreaterThan(0);
  });

  it('moves the top edge or a corner and keeps the opposite sides', async () => {
    const el = await makeDashboard({
      editable: true,
      compact: 'none',
      resizeHandles: ['n', 'nw'],
      items: [{ id: 'b', x: 4, y: 2, w: 4, h: 2 }],
    });
    const cells = () => {
      const { x, y, w, h } = el.getPanel('b')!;
      return [x, y, w, h];
    };
    const drag = async (edge: string, dx: number, dy: number) => {
      const handle = el.shadowRoot!.querySelector<HTMLElement>(
        `.handle[data-edge="${edge}"]`,
      )!;
      handle.dispatchEvent(pointerEvent('pointerdown', 500, 500));
      handle.dispatchEvent(pointerEvent('pointermove', 500 + dx, 500 + dy));
      handle.dispatchEvent(pointerEvent('pointerup', 500 + dx, 500 + dy));
      await settleDashboard(el);
    };
    await drag('n', 300, -100);
    const [x, y, w, h] = cells();
    expect([x, w, y! + h!]).toEqual([4, 4, 4]);
    expect(y).toBeLessThan(2);
    await drag('nw', -200, 100);
    const [left, top, width, height] = cells();
    expect([left! + width!, top! + height!]).toEqual([8, 4]);
    expect(left).toBeLessThan(4);
    expect(top).toBeGreaterThan(y!);
  });

  it('hides handles from readers and takes an empty list as not resizable', async () => {
    const el = await makeDashboard({ editable: true });
    await settleDashboard(el);
    const corner = el.shadowRoot!.querySelector('.tile[data-id="a"] .handle')!;
    expect(corner.getAttribute('aria-hidden')).toBe('true');
    el.updateItem('a', { resizeHandles: [] });
    await settleDashboard(el);
    expect(handles(el, 'a')).toEqual([]);
    const tile = el.shadowRoot!.querySelector<HTMLElement>('[data-id="a"]')!;
    tile.focus();
    for (const key of [' ', 'ArrowRight', ' '])
      tile.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          shiftKey: key === 'ArrowRight',
          bubbles: true,
        }),
      );
    await settleDashboard(el);
    expect([el.getPanel('a')!.w, el.getPanel('a')!.h]).toEqual([4, 2]);
  });
});
