import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

const group = (id: string, options: Record<string, unknown> = {}) => ({
  type: 'tabs',
  id,
  activePaneId: `${id}-1`,
  panes: [{ id: `${id}-1`, kind: 'tool', title: id }],
  ...options,
});

const split = (
  id: string,
  sizes: number[],
  children: unknown[],
  options: Record<string, unknown> = {},
) => ({
  type: 'split',
  id,
  orientation: 'horizontal',
  sizes,
  children,
  ...options,
});

const toLayout = (root: unknown): DockLayout =>
  ({ root }) as unknown as DockLayout;

async function settle(dock: WarDockManager): Promise<void> {
  await dock.updateComplete;
  await dock.updateComplete;
}

async function mount(root: unknown): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = toLayout(root);
  document.body.append(dock);
  await settle(dock);
  return dock;
}

const sizes = (dock: WarDockManager): number[] =>
  dock.getLayout()!.root['sizes'] as number[];
const reset = (dock: WarDockManager) =>
  dock
    .shadowRoot!.querySelector('.sash')!
    .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
const pair = (id: string, weights: number[]) =>
  split(id, weights, [group(`${id}a`), group(`${id}b`)]);

describe('war-dock-manager with a replaced layout', () => {
  it('resets to the sizes of the layout the app assigned last', async () => {
    const dock = await mount(pair('root', [0.5, 0.5]));
    dock.doubleClickAction = 'reset';
    dock.layout = toLayout(pair('root', [0.2, 0.8]));
    await settle(dock);
    await dock.setSizes('root', [1, 1]);
    reset(dock);
    expect(sizes(dock)[0]).toBeCloseTo(0.2);
  });

  it('keeps the first sizes when the app sends a change back', async () => {
    const dock = await mount(pair('root', [0.3, 0.7]));
    dock.doubleClickAction = 'reset';
    dock.addEventListener('war-layout-change', (event) => {
      dock.layout = structuredClone(
        (event as CustomEvent<{ layout: DockLayout }>).detail.layout,
      );
    });
    await dock.setSizes('root', [1, 1]);
    await settle(dock);
    reset(dock);
    expect(sizes(dock)[0]).toBeCloseTo(0.3);
  });

  it('does not reset a split to the sizes of one removed before it', async () => {
    const inner = pair('inner', [0.25, 0.75]);
    const dock = await mount(
      split('outer', [0.5, 0.5], [pair('gone', [0.9, 0.1]), inner]),
    );
    dock.doubleClickAction = 'reset';
    await dock.setSizes('inner', [1, 1]);
    dock.layout = toLayout(
      structuredClone(dock.getLayout()!.root.children![1]),
    );
    await settle(dock);
    reset(dock);
    expect(sizes(dock)[0]).toBeCloseTo(0.25);
  });

  it('does not give a new split the pixels of the one it replaces', async () => {
    const observers: (() => void)[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(run: (entries: unknown[]) => void) {
          observers.push(() => run([]));
        }
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      },
    );
    let width = 400;
    let isShown = true;
    const dock = document.createElement('war-dock-manager');
    const rect = (size: number) =>
      ({ width: size, height: size && 100 }) as DOMRect;
    dock.getBoundingClientRect = () => rect(width);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement) {
        if (!isShown || !this.classList.contains('cell')) return rect(0);
        const all = [...this.parentElement!.children];
        const at = all
          .filter((e) => e.classList.contains('cell'))
          .indexOf(this);
        return rect(sizes(dock)[at]! * width);
      },
    );
    const last = { resizePolicy: 'last' };
    dock.layout = toLayout(
      split('one', [0.9, 0.1], [group('a'), group('b')], last),
    );
    document.body.append(dock);
    await settle(dock);
    // The new split is not laid out yet, as in a hidden tab.
    isShown = false;
    dock.layout = toLayout(
      split('two', [0.5, 0.5], [group('c'), group('d')], last),
    );
    await settle(dock);
    isShown = true;
    width = 500;
    observers.forEach((run) => run());
    await new Promise((done) => requestAnimationFrame(() => done(undefined)));
    expect(sizes(dock)).toEqual([0.5, 0.5]);
  });

  it('drops the limits of the old axis when a split turns', async () => {
    const limited = () =>
      split(
        'root',
        [0.5, 0.5],
        [group('a', { minSize: 120, maxSize: 300 }), group('b')],
      );
    const dock = await mount(limited());
    const cell = (): HTMLElement => dock.shadowRoot!.querySelector('.cell')!;
    expect(cell().style.minWidth).toBe('120px');
    dock.layout = toLayout({ ...limited(), orientation: 'vertical' });
    await settle(dock);
    expect(cell().style.minHeight).toBe('120px');
    expect(cell().style.minWidth).toBe('');
    expect(cell().style.maxWidth).toBe('');
  });
});
