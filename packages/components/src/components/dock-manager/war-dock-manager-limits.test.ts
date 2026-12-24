import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

afterEach(() => document.body.replaceChildren());

type Options = Record<string, unknown>;

const group = (id: string, options: Options = {}) => ({
  type: 'tabs',
  id,
  activePaneId: `${id}-1`,
  panes: [{ id: `${id}-1`, kind: 'tool', title: id }],
  ...options,
});

/** Mounts a split; with no layout engine a split measures as one unit. */
async function mount(
  children: Options[],
  sizes: number[],
  split: Options = {},
): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = {
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes,
      children: children.map((options, i) => group(`g${i}`, options)),
      ...split,
    },
  } as unknown as DockLayout;
  document.body.append(dock);
  await dock.updateComplete;
  await dock.updateComplete;
  return dock;
}

const bars = (dock: WarDockManager): HTMLElement[] => [
  ...dock.shadowRoot!.querySelectorAll<HTMLElement>('.sash'),
];
const cells = (dock: WarDockManager): HTMLElement[] => [
  ...dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell'),
];
const sizes = (dock: WarDockManager): number[] =>
  dock.getLayout()!.root['sizes'] as number[];
const press = (bar: HTMLElement, key: string) =>
  bar.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

describe('war-dock-manager limits and units', () => {
  it('lays pixel panes out in pixels and keeps their unit', async () => {
    const dock = await mount([{ size: '240px' }, {}, {}], [0.2, 0.5, 0.3]);
    expect(cells(dock)[0]!.style.flex).toBe('0 1 240px');
    // The panes that share the free space add up to one, so they fill it.
    expect(cells(dock)[1]!.style.flex).toBe('0.625 1 0%');
    expect(cells(dock)[2]!.style.flex).toBe('0.375 1 0%');
    await expect(dock.getSizes('root')).resolves.toMatchObject([
      { size: '240px' },
      { size: 0.5 },
      { size: 0.3 },
    ]);
  });

  it('stops at minSize and maxSize percentages', async () => {
    const dock = await mount(
      [{ minSize: '20%' }, { minSize: '30%', maxSize: '60%' }],
      [0.5, 0.5],
    );
    press(bars(dock)[0]!, 'Home');
    expect(sizes(dock)[0]).toBeCloseTo(0.4);
    press(bars(dock)[0]!, 'End');
    expect(sizes(dock)[0]).toBeCloseTo(0.7);
    expect(cells(dock)[1]!.style.minWidth).toBe('30%');
  });

  it('lets the other panes fill the split when one stops at a limit', async () => {
    const dock = await mount([{}, { maxSize: 500 }, {}], [0.2, 0.6, 0.2]);
    const grow = cells(dock).map((cell) => parseFloat(cell.style.flexGrow));
    expect(Math.min(...grow)).toBeGreaterThanOrEqual(1);
    expect(grow[1]! / grow[0]!).toBeCloseTo(3);
  });

  it('disables the splitters of fixed panes only', async () => {
    const dock = await mount([{}, {}, { fixed: true }], [0.4, 0.4, 0.2]);
    const [first, second] = bars(dock);
    expect(first!.hasAttribute('aria-disabled')).toBe(false);
    expect(second!.getAttribute('aria-disabled')).toBe('true');
    expect(second!.tabIndex).toBe(-1);
    press(second!, 'End');
    expect(sizes(dock)).toEqual([0.4, 0.4, 0.2]);
    press(first!, 'ArrowRight');
    expect(sizes(dock)[2]).toBeCloseTo(0.2);
    expect(sizes(dock)[0]).toBeCloseTo(0.41);
  });

  it('keeps a disabled splitter focusable when asked', async () => {
    const dock = await mount([{}, {}], [0.5, 0.5], {
      splitters: [{ disabled: true, focusableWhenDisabled: true }],
    });
    expect(bars(dock)[0]!.tabIndex).toBe(0);
    press(bars(dock)[0]!, 'ArrowRight');
    expect(sizes(dock)).toEqual([0.5, 0.5]);
  });

  it('applies the policy to the very first change of the dock', async () => {
    // Other parts of the kit observe sizes too: tell every observer.
    const observers: (() => void)[] = [];
    const notify = (): void => observers.forEach((run) => run());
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
    const rect = (size: () => number) => () =>
      ({ width: size(), height: 100 }) as DOMRect;
    const dock = document.createElement('war-dock-manager');
    dock.getBoundingClientRect = rect(() => width);
    dock.layout = {
      root: {
        type: 'split',
        id: 'root',
        orientation: 'horizontal',
        sizes: [0.5, 0.5],
        resizePolicy: 'last',
        children: [group('a'), group('b')],
      },
    } as unknown as DockLayout;
    // Each pane measures its share of the dock, as a browser would.
    const measure = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const all = [...(this.parentElement?.children ?? [])];
        const at = all
          .filter((e) => e.classList.contains('cell'))
          .indexOf(this);
        const share =
          at < 0 ? 0 : (dock.getLayout()!.root['sizes'] as number[]);
        return rect(() => (share ? share[at]! * width : 0))();
      });
    document.body.append(dock);
    await dock.updateComplete;
    await dock.updateComplete;
    width = 500;
    notify();
    await new Promise((done) => requestAnimationFrame(() => done(undefined)));
    expect(sizes(dock)[0]).toBeCloseTo(0.4);
    measure.mockRestore();
    vi.unstubAllGlobals();
  });

  it('accepts percentages in setSizes and clamps them', async () => {
    const dock = await mount([{ maxSize: '50%' }, {}], [0.5, 0.5]);
    await dock.setSizes('root', ['80%', '20%']);
    expect(sizes(dock)[0]! / (sizes(dock)[0]! + sizes(dock)[1]!)).toBeCloseTo(
      0.5 / 0.7,
    );
  });
});
