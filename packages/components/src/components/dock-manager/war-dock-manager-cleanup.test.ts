import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import { setDevMode } from '../../base/dev-warn.js';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

afterEach(() => {
  setDevMode(false);
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

type Options = Record<string, unknown>;

const group = (id: string, options: Options = {}) => ({
  type: 'tabs',
  id,
  activePaneId: `${id}-1`,
  panes: [{ id: `${id}-1`, kind: 'tool', title: id }],
  ...options,
});

const root = (
  id: string,
  sizes: number[],
  options: Options = {},
  first: Options = {},
) =>
  ({
    root: {
      type: 'split',
      id,
      orientation: 'horizontal',
      sizes,
      children: [group(`${id}-a`, first), group(`${id}-b`)],
      ...options,
    },
  }) as unknown as DockLayout;

async function mount(layout: DockLayout): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = layout;
  document.body.append(dock);
  await dock.updateComplete;
  await dock.updateComplete;
  for (const cell of dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell'))
    cell.getBoundingClientRect = () => ({ width: 100, height: 100 }) as DOMRect;
  return dock;
}

const frame = () =>
  new Promise((done) => requestAnimationFrame(() => done(undefined)));
const bar = (dock: WarDockManager): HTMLElement =>
  dock.shadowRoot!.querySelector<HTMLElement>('.sash')!;
const send = (target: HTMLElement, type: string, init: PointerEventInit = {}) =>
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, pointerId: 1, ...init }),
  );

describe('war-dock-manager resize clean-up', () => {
  it('warns once about a threshold above the minimum', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const options = { collapsible: true, minSize: 60, collapseThreshold: 90 };
    const dock = await mount(root('r', [0.5, 0.5], {}, options));
    const splitter = bar(dock);
    for (const round of [1, 2]) {
      send(splitter, 'pointerdown', { clientX: 100 });
      for (const clientX of [90, 80, 70]) {
        send(splitter, 'pointermove', { clientX: clientX - round });
        await frame();
      }
      send(splitter, 'pointerup', { clientX: 100 });
    }
    const said = warn.mock.calls.filter(([text]) =>
      String(text).includes('collapseThreshold'),
    );
    expect(said).toHaveLength(1);
  });

  const waiting = async () => {
    const dock = await mount(
      root('r', [0.5, 0.5], {
        splitters: [{ touchActivation: 'longPress', longPressDelay: 300 }],
      }),
    );
    vi.useFakeTimers();
    const splitter = bar(dock);
    send(splitter, 'pointerdown', { clientX: 100, pointerType: 'touch' });
    return { dock, splitter };
  };

  it('gives a waiting long press up when the dock leaves the page', async () => {
    const { dock, splitter } = await waiting();
    const focus = vi.spyOn(splitter, 'focus');
    dock.remove();
    vi.advanceTimersByTime(400);
    expect(focus).not.toHaveBeenCalled();
    expect(dock.hasAttribute('data-resizing')).toBe(false);
  });

  it('gives a waiting long press up when the split changes', async () => {
    const { dock } = await waiting();
    dock.layout = root('r', [0.5, 0.5], { orientation: 'vertical' });
    await dock.updateComplete;
    vi.advanceTimersByTime(400);
    expect(dock.hasAttribute('data-resizing')).toBe(false);
  });

  it('forgets a split that left the layout', async () => {
    const dock = await mount(root('r', [0.2, 0.8]));
    await dock.setSizes('r', [0.6, 0.4]);
    dock.layout = root('other', [0.5, 0.5]);
    await dock.updateComplete;
    dock.layout = root('r', [0.6, 0.4]);
    await dock.updateComplete;
    await dock.setSizes('r', [0.5, 0.5]);
    await dock.resetSizes('r');
    // Back as a new split: reset goes to the sizes it came back with.
    expect((dock.getLayout()!.root['sizes'] as number[])[0]).toBeCloseTo(0.6);
  });
});
