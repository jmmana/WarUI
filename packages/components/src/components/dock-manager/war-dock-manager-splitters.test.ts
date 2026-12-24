import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

const group = (id: string) => ({
  type: 'tabs',
  id,
  activePaneId: `${id}-1`,
  panes: [{ id: `${id}-1`, kind: 'tool', title: id }],
});

const frame = () =>
  new Promise((done) => requestAnimationFrame(() => done(undefined)));

/** Mounts two equal panes of 400 pixels each, as far as the dock can tell. */
async function mount(
  split: Record<string, unknown> = {},
): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = {
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.5, 0.5],
      children: [group('a'), group('b')],
      ...split,
    },
  } as unknown as DockLayout;
  document.body.append(dock);
  await dock.updateComplete;
  await dock.updateComplete;
  for (const cell of dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell'))
    cell.getBoundingClientRect = () => ({ width: 400, height: 400 }) as DOMRect;
  return dock;
}

const bar = (dock: WarDockManager): HTMLElement =>
  dock.shadowRoot!.querySelector<HTMLElement>('.sash')!;
const first = (dock: WarDockManager): number =>
  (dock.getLayout()!.root['sizes'] as number[])[0]! * 800;
const send = (
  dock: WarDockManager,
  type: string,
  clientX: number,
  init: PointerEventInit = {},
) =>
  bar(dock).dispatchEvent(
    new PointerEvent(type, { clientX, pointerId: 1, bubbles: true, ...init }),
  );
const press = (dock: WarDockManager, key: string) =>
  bar(dock).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const record = (dock: WarDockManager, type: string) => {
  const log: Record<string, unknown>[] = [];
  dock.addEventListener(type, (event) =>
    log.push((event as CustomEvent<Record<string, unknown>>).detail),
  );
  return log;
};

describe('war-dock-manager splitters', () => {
  it('takes its thickness and grab areas from the layout', async () => {
    const dock = await mount({
      splitters: [{ size: 1, hitAreaSize: 8, touchHitAreaSize: 30 }],
    });
    expect(bar(dock).style.flexBasis).toBe('1px');
    expect(bar(dock).style.getPropertyValue('--_hit')).toBe('8px');
    expect(bar(dock).style.getPropertyValue('--_touch-hit')).toBe('30px');
  });

  it('moves only a ghost line until the release', async () => {
    const dock = await mount({ resizeMode: 'ghost' });
    const log = record(dock, 'war-resize');
    send(dock, 'pointerdown', 400);
    send(dock, 'pointermove', 480);
    await frame();
    expect(first(dock)).toBe(400);
    expect(bar(dock).style.transform).toBe('translateX(80px)');
    expect(log.at(-1)).toMatchObject({
      isPreview: true,
      pixelsAfter: [480, 320],
    });
    send(dock, 'pointerup', 480);
    expect(first(dock)).toBeCloseTo(480);
    expect(bar(dock).style.transform).toBe('');
    expect(log.at(-1)).toMatchObject({ isPreview: false });
  });

  it('leaves the panes alone when a ghost drag is cancelled', async () => {
    const dock = await mount({ resizeMode: 'ghost' });
    send(dock, 'pointerdown', 400);
    send(dock, 'pointermove', 480);
    await frame();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(first(dock)).toBe(400);
    expect(bar(dock).style.transform).toBe('');
  });

  it('snaps to the nearest point, unless Alt is held', async () => {
    const dock = await mount({ snapPoints: ['25%', '75%', 610] });
    const log = record(dock, 'war-snap');
    send(dock, 'pointerdown', 400);
    send(dock, 'pointermove', 595);
    await frame();
    expect(first(dock)).toBeCloseTo(600);
    expect(log).toMatchObject([{ position: 600, share: 0.75 }]);
    send(dock, 'pointermove', 595, { altKey: true });
    await frame();
    expect(first(dock)).toBeCloseTo(595);
    send(dock, 'pointerup', 608);
    expect(first(dock)).toBeCloseTo(610);
  });

  it('jumps between snap points with PageUp and PageDown', async () => {
    const dock = await mount({ snapPoints: ['25%', '75%'] });
    press(dock, 'PageDown');
    expect(first(dock)).toBeCloseTo(600);
    const dockAgain = await mount({ snapPoints: ['25%', '75%'] });
    press(dockAgain, 'PageUp');
    expect(first(dockAgain)).toBeCloseTo(200);
  });

  it('keeps drags and key steps on the grid, from either end', async () => {
    const dock = await mount({ snapIncrement: 64 });
    send(dock, 'pointerdown', 400);
    send(dock, 'pointerup', 470);
    expect(first(dock)).toBeCloseTo(448);
    const end = await mount({
      snapIncrement: 64,
      snapIncrementOrigin: 'end',
    });
    press(end, 'ArrowRight');
    expect((800 - first(end)) % 64).toBeCloseTo(0);
    expect(first(end)).toBeGreaterThan(400);
  });

  it('waits for a long press on touch, and lets a swipe go', async () => {
    const dock = await mount({
      splitters: [{ touchActivation: 'longPress', longPressDelay: 300 }],
    });
    expect(bar(dock).style.touchAction).toBe('auto');
    vi.useFakeTimers();
    const touch = { pointerType: 'touch' };
    send(dock, 'pointerdown', 400, touch);
    send(dock, 'pointermove', 440, touch);
    vi.advanceTimersByTime(400);
    expect(dock.hasAttribute('data-resizing')).toBe(false);
    send(dock, 'pointerdown', 400, touch);
    vi.advanceTimersByTime(299);
    expect(dock.hasAttribute('data-resizing')).toBe(false);
    vi.advanceTimersByTime(1);
    expect(dock.hasAttribute('data-resizing')).toBe(true);
    send(dock, 'pointercancel', 400, touch);
  });
});
