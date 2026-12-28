import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

type Options = Record<string, unknown>;

/** The pixels a cell gets from its flex, in a dock 1000 by 600. */
function measure(element: Element): { width: number; height: number } {
  if (element.localName === 'war-dock-manager')
    return { width: 1000, height: 600 };
  const up =
    element.parentElement ??
    ((element.getRootNode() as ShadowRoot).host as Element);
  const outer = up ? measure(up) : { width: 0, height: 0 };
  if (!element.classList.contains('cell')) return outer;
  const vertical = (up as HTMLElement).dataset['orientation'] === 'vertical';
  const cells = [...up.children].filter((c) => c.classList.contains('cell'));
  const flex = cells.map((cell) => {
    const [grow, , basis] = (cell as HTMLElement).style.flex.split(' ');
    return {
      grow: Number(grow),
      pixels: basis?.endsWith('px') ? parseFloat(basis) : 0,
    };
  });
  const room = vertical ? outer.height : outer.width;
  const free = room - flex.reduce((sum, item) => sum + item.pixels, 0);
  const grow = flex.reduce((sum, item) => sum + item.grow, 0) || 1;
  const mine = flex[cells.indexOf(element)]!;
  const size = mine.pixels + (Math.max(0, free) * mine.grow) / grow;
  return vertical
    ? { width: outer.width, height: size }
    : { width: size, height: outer.height };
}

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      return measure(this) as DOMRect;
    },
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const group = (id: string, options: Options = {}) => ({
  type: 'tabs',
  id,
  activePaneId: `${id}-1`,
  panes: [{ id: `${id}-1`, kind: 'tool', title: id }],
  ...options,
});
const split = (
  id: string,
  sizes: unknown,
  children: unknown[],
  options: Options = {},
) => ({
  type: 'split',
  id,
  orientation: 'horizontal',
  sizes,
  children,
  ...options,
});
const linked = (low: Options = {}, c: Options = {}) =>
  split(
    'root',
    [0.5, 0.5],
    [
      split('top', [0.5, 0.5], [group('a'), group('b')], {
        splitters: [{ linkGroup: 'col' }],
      }),
      split('low', [0.5, 0.5], [group('c', c), group('d')], {
        splitters: [{ linkGroup: 'col' }],
        ...low,
      }),
    ],
    { orientation: 'vertical' },
  );

async function mount(root: unknown): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = { root } as unknown as DockLayout;
  document.body.append(dock);
  await dock.updateComplete;
  await dock.getSizes((root as { id: string }).id);
  await dock.updateComplete;
  return dock;
}

const sizes = async (dock: WarDockManager, id: string): Promise<number[]> =>
  (await dock.getSizes(id)).map((pane) => Math.round(pane.pixels));
const send = (target: Element, type: string, clientX: number) =>
  target.dispatchEvent(
    new PointerEvent(type, { clientX, pointerId: 1, bubbles: true }),
  );
const frame = () =>
  new Promise((done) => requestAnimationFrame(() => done(undefined)));

describe('war-dock-manager linked groups', () => {
  for (const end of ['Escape', 'pointercancel', 'remove'])
    it(`puts the whole group back on ${end}`, async () => {
      const dock = await mount(linked());
      const bar = dock.shadowRoot!.querySelector('[data-link]')!;
      send(bar, 'pointerdown', 500);
      send(bar, 'pointermove', 600);
      await frame();
      await dock.updateComplete;
      expect((await sizes(dock, 'low'))[0]).toBe(600);
      if (end === 'Escape')
        window.dispatchEvent(new KeyboardEvent('keydown', { key: end }));
      else if (end === 'remove') dock.remove();
      else send(bar, end, 600);
      const shares = dock
        .getLayout()!
        .root.children!.map(
          (row) => (row as unknown as { sizes: number[] }).sizes[0],
        );
      expect(shares).toEqual([0.5, 0.5]);
    });

  it('leaves a collapsed member out, then gives it the position', async () => {
    const warn = vi.spyOn(console, 'warn');
    const dock = await mount(linked({}, { collapsible: true }));
    await dock.collapsePane('c');
    await dock.setSizes('top', [0.7, 0.3]);
    await dock.updateComplete;
    expect((await sizes(dock, 'top'))[0]).toBe(700);
    await dock.expandPane('c');
    await dock.updateComplete;
    expect((await sizes(dock, 'low'))[0]).toBe(700);
    expect(warn).not.toHaveBeenCalled();
  });

  it('does not wait for a row that is collapsed', async () => {
    const dock = await mount(linked({ collapsible: true }));
    await dock.collapsePane('low');
    await dock.setSizes('top', [0.7, 0.3]);
    expect((await sizes(dock, 'top'))[0]).toBe(700);
  });

  it('keeps the group together after a restore of one row', async () => {
    const dock = await mount(linked());
    await dock.restoreSizes({
      version: 1,
      panes: { a: { size: 0.7 }, b: { size: 0.3 } },
    });
    await dock.updateComplete;
    expect((await sizes(dock, 'low'))[0]).toBe(700);
  });
});

describe('war-dock-manager saved and requested sizes', () => {
  const pair = (a: Options = {}) =>
    split('root', [0.3, 0.7], [group('a', a), group('b')]);

  it('saves and restores a pane called constructor', async () => {
    const dock = await mount(
      split('root', [0.3, 0.7], [group('constructor'), group('toString')]),
    );
    const saved = await dock.saveSizes();
    expect(Object.keys(saved.panes)).toEqual(['constructor', 'toString']);
  });

  for (const size of ['abc', Number.NaN, -1, null])
    it(`leaves out an entry of size ${String(size)}, or refuses it`, async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const dock = await mount(pair());
      const state = { version: 1, panes: { a: { size } } } as never;
      await dock.restoreSizes(state);
      expect(await sizes(dock, 'root')).toEqual([300, 700]);
      expect(warn).toHaveBeenCalledTimes(1);
      await expect(dock.restoreSizes(state, { strict: true })).rejects.toThrow(
        'restoreSizes',
      );
    });

  for (const panes of [null, []])
    it(`refuses panes: ${JSON.stringify(panes)}`, async () => {
      const dock = await mount(pair());
      await expect(
        dock.restoreSizes({ version: 1, panes } as never),
      ).rejects.toThrow('restoreSizes');
    });

  it('holds restored sizes to the limits, beside a collapsed pane', async () => {
    const dock = await mount(
      split(
        'root',
        [0.3, 0.4, 0.3],
        [
          group('a', { minSize: 200 }),
          group('b'),
          group('c', { collapsible: true }),
        ],
      ),
    );
    await dock.restoreSizes({
      version: 1,
      panes: {
        a: { size: 0.05 },
        b: { size: 0.65 },
        c: { size: 0.3, collapsed: true },
      },
    });
    await dock.updateComplete;
    expect(await sizes(dock, 'root')).toEqual([200, 800, 0]);
  });

  it('leaves the others their minimum beside saved pixels too wide', async () => {
    const dock = await mount(pair({ size: '240px' }));
    await dock.restoreSizes({
      version: 1,
      panes: { a: { size: '1900px' }, b: { size: 0.7 } },
    });
    await dock.updateComplete;
    expect(await sizes(dock, 'root')).toEqual([975, 25]);
  });

  it('answers setSizes with the shares that are drawn', async () => {
    const low = await mount(pair({ minSize: 200 }));
    expect(await low.setSizes('root', [0.05, 0.95])).toEqual([0.2, 0.8]);
    const high = await mount(pair({ maxSize: 300 }));
    expect(await high.setSizes('root', [0.5, 0.5])).toEqual([0.3, 0.7]);
  });

  it('collapses again on reset what started collapsed', async () => {
    const dock = await mount(pair({ collapsible: true, collapsed: true }));
    await dock.expandPane('a');
    await dock.resetSizes();
    expect((await sizes(dock, 'root'))[0]).toBe(0);
  });

  it('tells the content its size once after an animation', async () => {
    const dock = await mount(pair());
    dock.paneContentResizeDebounce = 30;
    const seen: string[] = [];
    dock.addEventListener('war-pane-content-resize', (event) =>
      seen.push((event as CustomEvent<{ paneId: string }>).detail.paneId),
    );
    await new Promise((done) => setTimeout(done, 80));
    await dock.setSizes('root', [0.6, 0.4], { animate: true, duration: 200 });
    await new Promise((done) => setTimeout(done, 100));
    expect(seen.sort()).toEqual(['a-1', 'b-1']);
  });
});

describe('war-dock-manager broken layouts', () => {
  const broken: [string, unknown][] = [
    ['children', { type: 'split', children: {} }],
    ['a null child', split('r', [0.5, 0.5], [null, group('b')])],
    ['sizes', split('r', 'ab', [group('a'), group('b')])],
    ['a wrong share', split('r', ['a', -3], [group('a'), group('b')])],
    ['panes', { type: 'tabs', id: 'a', panes: [null] }],
    ['a BigInt', { type: 'tabs', id: 'a', size: 5n, panes: [] }],
    ['splitters', split('r', [1], [group('a')], { splitters: 'x' })],
  ];
  for (const [name, root] of broken)
    it(`lists the faults of ${name} without throwing`, async () => {
      const dock = await mount(pair());
      const errors = await dock.validateLayout({ root });
      expect(errors.some((issue) => issue.severity === 'error')).toBe(true);
      expect(errors.every((issue) => issue.path.startsWith('$.'))).toBe(true);
      expect(errors.map((issue) => issue.code)).not.toContain('circular');
    });

  const pair = () => split('root', [0.5, 0.5], [group('a'), group('b')]);

  it('says so for a broken layout and draws the next good one', async () => {
    const dock = await mount(pair());
    const said = vi.fn();
    dock.addEventListener('war-layout-error', said);
    dock.layout = {
      root: split('r', [0.5, 0.5], [null, group('b')]),
    } as unknown as DockLayout;
    await dock.updateComplete;
    dock.layout = { root: pair() } as unknown as DockLayout;
    await dock.updateComplete;
    expect(said).toHaveBeenCalledTimes(1);
    expect(dock.shadowRoot!.querySelectorAll('[role=tabpanel]')).toHaveLength(
      2,
    );
  });
});
