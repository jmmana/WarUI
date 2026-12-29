import { describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createDashboardController } from './dashboard-headless.js';

const items = [
  { id: 'a', x: 0, y: 0, w: 4, h: 2, label: 'A' },
  { id: 'b', x: 4, y: 0, w: 4, h: 2 },
];

const key = (name: string, shiftKey = false) =>
  new KeyboardEvent('keydown', { key: name, shiftKey, cancelable: true });

const press =
  (controller: ReturnType<typeof createDashboardController>) =>
  (name: string, shift = false) => {
    const props = controller.getTileProps('a');
    (props['onkeydown'] as (e: Event) => void)(key(name, shift));
  };

describe('headless dashboard', () => {
  // First: a development warning is shown only once.
  it('warns when the container props are never asked for', () => {
    setDevMode(true);
    vi.useFakeTimers();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    createDashboardController({ items }).getTileProps('a');
    vi.runAllTimers();
    expect(warn).toHaveBeenCalled();
    vi.useRealTimers();
    setDevMode(false);
  });

  it('gives roles, tab stops and positions, and x/y for SVG', () => {
    const c = createDashboardController({ items, width: 1200 });
    c.getContainerProps();
    const tile = c.getTileProps('b');
    expect(tile['role']).toBe('group');
    expect(tile['tabindex']).toBe(0);
    expect((tile['style'] as Record<string, string>)['position']).toBe(
      'absolute',
    );
    expect(c.getTileProps('b', {}, { svg: true })['x']).toBeGreaterThan(0);
    expect(c.getPlaceholderProps()['hidden']).toBe(true);
    expect(c.getContainerProps()['role']).toBe('region');
  });

  it('moves and resizes with the keyboard, and Escape puts it back', () => {
    const changed = vi.fn();
    const c = createDashboardController({ items, onChange: changed });
    const hit = press(c);
    hit(' ');
    hit('ArrowDown');
    hit('ArrowRight', true);
    expect(c.items[0]).toMatchObject({ y: 1, w: 5 });
    hit('Escape');
    expect(c.items[0]).toMatchObject({ y: 0, w: 4 });
    expect(changed).toHaveBeenCalled();
  });

  it("runs the page's handler first, and preventDefault stops its own", () => {
    const c = createDashboardController({ items });
    const own = vi.fn((e: Event) => e.preventDefault());
    const props = c.getTileProps('a', {
      onkeydown: own,
      style: { color: 'x' },
    });
    (props['onkeydown'] as (e: Event) => void)(key(' '));
    expect(own).toHaveBeenCalled();
    expect(c.grabbed).toBeUndefined();
    expect(props['style']).toMatchObject({ color: 'x', position: 'absolute' });
  });

  it('leaves keys typed in a control of the panel alone', () => {
    const c = createDashboardController({ items });
    c.getContainerProps();
    const tile = document.createElement('div');
    const input = tile.appendChild(document.createElement('input'));
    tile.addEventListener(
      'keydown',
      c.getTileProps('a')['onkeydown'] as EventListener,
    );
    const space = new KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(space);
    expect(space.defaultPrevented).toBe(false);
    expect(c.grabbed).toBeUndefined();
  });

  it('follows the pointer from the grip', () => {
    const c = createDashboardController({ items, width: 1200 });
    const grip = document.body.appendChild(document.createElement('button'));
    const props = c.getHandleProps('a');
    grip.addEventListener('pointerdown', props['onpointerdown'] as never);
    grip.dispatchEvent(new PointerEvent('pointerdown', { button: 0 }));
    document.dispatchEvent(new PointerEvent('pointermove', { clientY: 130 }));
    document.dispatchEvent(new PointerEvent('pointerup'));
    expect(c.items[0]!.y).toBeGreaterThan(0);
    expect(c.grabbed).toBeUndefined();
  });
});
