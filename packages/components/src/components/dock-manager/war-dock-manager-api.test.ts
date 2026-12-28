import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

afterEach(() => {
  vi.restoreAllMocks();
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

async function mount(root: unknown): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = { root } as unknown as DockLayout;
  document.body.append(dock);
  await dock.updateComplete;
  await dock.updateComplete;
  return dock;
}

const node = (dock: WarDockManager, at = 0) =>
  (at === 0
    ? dock.getLayout()!.root
    : dock.getLayout()!.root.children![at - 1]!) as unknown as Record<
    string,
    unknown
  >;
const sizes = (dock: WarDockManager, at = 0) => node(dock, at)['sizes'];
const sashes = (dock: WarDockManager): HTMLElement[] => [
  ...dock.shadowRoot!.querySelectorAll<HTMLElement>('.sash'),
];
const press = (bar: HTMLElement, key: string) =>
  bar.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const pair = (options: Record<string, unknown> = {}) =>
  split(
    'root',
    [0.3, 0.7],
    [group('a', { collapsible: true }), group('b')],
    options,
  );

describe('war-dock-manager sizing API', () => {
  it('resets every split to the sizes it started with', async () => {
    const dock = await mount(pair());
    await dock.setSizes('root', [1, 1]);
    await dock.collapsePane('a');
    await dock.resetSizes();
    expect(sizes(dock)).toEqual([0.3, 0.7]);
    expect(node(dock, 1)['collapsed']).toBeUndefined();
  });

  it('animates a change and leaves no transition behind', async () => {
    const dock = await mount(pair());
    const cell = dock.shadowRoot!.querySelector<HTMLElement>('.cell')!;
    const done = dock.setSizes('root', [1, 1], {
      animate: true,
      duration: 300,
    });
    await vi.waitFor(() => expect(cell.style.transition).toContain('300ms'));
    await done;
    expect(cell.style.transition).toBe('');
    expect(sizes(dock)).toEqual([0.5, 0.5]);
  });

  it('cancels the running movement when a new change takes over', async () => {
    const dock = await mount(pair());
    const cancel = vi.fn();
    for (const cell of dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell'))
      cell.getAnimations = () => [{ cancel } as unknown as Animation];
    const first = dock.setSizes('root', [1, 1], {
      animate: true,
      duration: 5000,
    });
    await vi.waitFor(() => expect(sizes(dock)).toEqual([0.5, 0.5]));
    await dock.setSizes('root', [1, 3]);
    await first;
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it('does not move for people who ask for less motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
    const dock = await mount(pair());
    const cell = dock.shadowRoot!.querySelector<HTMLElement>('.cell')!;
    await dock.setSizes('root', [1, 1], { animate: true, duration: 5000 });
    expect(cell.style.transition).toBe('');
    vi.unstubAllGlobals();
  });
});

describe('war-dock-manager saved sizes', () => {
  it('saves and restores sizes and collapsed panes by id', async () => {
    const dock = await mount(pair());
    await dock.setSizes('root', [1, 3]);
    await dock.collapsePane('a');
    const saved = await dock.saveSizes();
    expect(saved).toEqual({
      version: 1,
      panes: { a: { size: 0.25, collapsed: true }, b: { size: 0.75 } },
    });
    const again = await mount(pair());
    await again.restoreSizes(JSON.stringify(saved));
    expect(sizes(again)).toEqual([0.25, 0.75]);
    expect(node(again, 1)['collapsed']).toBe(true);
  });

  it('ignores unknown ids, or refuses them when strict', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const dock = await mount(pair());
    const state = { version: 1 as const, panes: { gone: { size: 0.5 } } };
    await dock.restoreSizes(state);
    expect(warn).toHaveBeenCalled();
    await expect(dock.restoreSizes(state, { strict: true })).rejects.toThrow(
      'gone',
    );
    await expect(dock.restoreSizes('{')).rejects.toThrow(SyntaxError);
    await expect(dock.restoreSizes('{"version":2}')).rejects.toThrow('version');
    expect(sizes(dock)).toEqual([0.3, 0.7]);
  });
});

describe('war-dock-manager linked splitters', () => {
  const linked = (limit: Record<string, unknown> = {}) =>
    split(
      'root',
      [0.5, 0.5],
      [
        split('top', [0.5, 0.5], [group('a'), group('b')], {
          splitters: [{ linkGroup: 'col' }],
        }),
        split('low', [0.5, 0.5], [group('c', limit), group('d')], {
          splitters: [{ linkGroup: 'col' }],
        }),
      ],
      { orientation: 'vertical' },
    );

  it('moves both and holds them to the tighter limit', async () => {
    const dock = await mount(linked({ maxSize: '70%' }));
    const ids: unknown[] = [];
    dock.addEventListener('war-resize', (event) =>
      ids.push(
        (event as CustomEvent<{ linkedSplitterIds?: string[] }>).detail
          .linkedSplitterIds,
      ),
    );
    const top = sashes(dock).find((bar) => bar.dataset['link'] === 'col')!;
    press(top, 'End');
    expect((sizes(dock, 1) as number[])[0]).toBeCloseTo(0.7);
    expect((sizes(dock, 2) as number[])[0]).toBeCloseTo(0.7);
    expect(ids[0]).toHaveLength(1);
    expect(top.getAttribute('aria-description')).toBe('Linked splitter');
  });

  it('keeps both where they are when one listener refuses', async () => {
    const dock = await mount(linked());
    dock.addEventListener('war-before-resize', (e) => e.preventDefault());
    press(
      sashes(dock).find((bar) => bar.dataset['link'])!,
      'End',
    );
    expect(sizes(dock, 1)).toEqual([0.5, 0.5]);
    expect(sizes(dock, 2)).toEqual([0.5, 0.5]);
  });

  it('highlights the whole group on focus', async () => {
    const dock = await mount(linked());
    const group = sashes(dock).filter((bar) => bar.dataset['link']);
    group[0]!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(group.map((b) => b.hasAttribute('data-linked-active'))).toEqual([
      true,
      true,
    ]);
  });
});

describe('war-dock-manager layout checks and content size', () => {
  it('lists every fault with its path and code', async () => {
    const dock = await mount(pair());
    const bad = {
      version: 2,
      root: split('r', [1, 1], [group('x', { size: '10em' }), group('x')], {
        resizeMode: 'slow',
        nope: 1,
      }),
    };
    const errors = await dock.validateLayout(bad, { strict: true });
    expect(errors.map((issue) => issue.code)).toEqual(
      expect.arrayContaining([
        'unsupported-version',
        'duplicate-id',
        'invalid-size',
        'invalid-option',
        'unknown-property',
      ]),
    );
    const loop: Record<string, unknown> = {};
    loop['root'] = loop;
    const [first] = await dock.validateLayout(loop);
    expect(first!.code).toBe('circular');
  });

  it('says so when the assigned layout has faults', async () => {
    const dock = await mount(pair());
    const seen: unknown[] = [];
    dock.addEventListener('war-layout-error', (event) => seen.push(event));
    dock.layout = {
      root: split(
        'r',
        [0.5, 0.5],
        [group('x', { minSize: 'big' }), group('y')],
      ),
    } as unknown as DockLayout;
    await dock.updateComplete;
    expect(seen).toHaveLength(1);
  });

  it('reports a pane size once, after it stops changing', async () => {
    const widths = { a: 100 };
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement) {
        const isPane = this.querySelector(':scope > slot[name="a-1"]');
        return { width: isPane ? widths.a : 50, height: 50 } as DOMRect;
      },
    );
    const dock = await mount(pair());
    dock.paneContentResizeDebounce = 30;
    const seen: unknown[] = [];
    dock.addEventListener('war-pane-content-resize', (event) =>
      seen.push((event as CustomEvent).detail),
    );
    for (const width of [120, 140, 160]) {
      widths.a = width;
      await dock.setSizes('root', [width, 300]);
    }
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    expect(seen[0]).toMatchObject({ paneId: 'a-1', width: 160 });
  });

  it('gives event sizes from the logical start, also right to left', async () => {
    const dock = await mount(split('r', [0.3, 0.7], [group('a'), group('b')]));
    dock.setAttribute('dir', 'rtl');
    await dock.updateComplete;
    let detail: { logicalSizes?: number[]; sizesAfter?: number[] } = {};
    dock.addEventListener('war-resize-end', (event) => {
      detail = (event as CustomEvent<typeof detail>).detail;
    });
    await dock.setSizes('r', [0.2, 0.8]);
    expect(detail.logicalSizes).toEqual(detail.sizesAfter);
    expect(detail.logicalSizes?.[0]).toBeCloseTo(0.2);
  });
});
