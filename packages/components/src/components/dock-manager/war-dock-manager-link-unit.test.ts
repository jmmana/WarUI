import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

type Options = Record<string, unknown>;

/** The width of a cell from its flex, in a dock 1000 wide; a splitter is 4. */
function measureWidth(element: Element): number {
  if (element.classList.contains('sash')) return 4;
  if (element.localName === 'war-dock-manager') return 1000;
  const up =
    element.parentElement ?? (element.getRootNode() as ShadowRoot).host;
  const outer = up ? measureWidth(up) : 0;
  if (!element.classList.contains('cell')) return outer;
  if ((up as HTMLElement).dataset['orientation'] === 'vertical') return outer;
  const cells = [...up.children].filter((c) => c.classList.contains('cell'));
  const grow = cells.map((cell) =>
    Number((cell as HTMLElement).style.flex.split(' ')[0]),
  );
  const total = grow.reduce((sum, value) => sum + value, 0) || 1;
  return (outer * grow[cells.indexOf(element)]!) / total;
}

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      return { width: measureWidth(this), height: 600 } as DOMRect;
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
  sizes: number[],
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

/** Two rows 1000 and 500 wide whose first splitters are linked. */
function rows(first: Options, second: Options = first, a = {}, c = {}) {
  const row = (id: string, x: string, y: string, link: Options, o = {}) =>
    split(id, [0.3, 0.7], [group(x, o), group(y)], {
      splitters: [{ linkGroup: 'col', ...link }],
    });
  return split(
    'root',
    [0.5, 0.5],
    [
      row('top', 'a', 'b', first, a),
      split(
        'lower',
        [0.5, 0.5],
        [row('low', 'c', 'd', second, c), group('side')],
      ),
    ],
    { orientation: 'vertical' },
  );
}
const PIXELS = { linkUnit: 'pixels' };

async function mount(root: unknown, dir?: string): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  // The test DOM computes no direction of its own.
  if (dir) Object.defineProperty(dock, 'direction', { get: () => dir });
  dock.layout = { root } as unknown as DockLayout;
  document.body.append(dock);
  await dock.updateComplete;
  await dock.getSizes('top');
  await dock.updateComplete;
  return dock;
}
const widths = async (dock: WarDockManager, id: string) =>
  (await dock.getSizes(id)).map((pane) => Math.round(pane.pixels));
const starts = async (dock: WarDockManager) => [
  (await widths(dock, 'top'))[0],
  (await widths(dock, 'low'))[0],
];
const settle = async (dock: WarDockManager, expected: number[]) =>
  vi.waitFor(async () => expect(await starts(dock)).toEqual(expected));
const bar = (dock: WarDockManager, at = 0) =>
  dock.shadowRoot!.querySelectorAll<HTMLElement>('[data-link]')[at]!;
const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

describe('war-dock-manager linkUnit', () => {
  it('stays a share of each split by default', async () => {
    const dock = await mount(rows({}));
    await dock.setSizes('top', [0.4, 0.6]);
    await dock.updateComplete;
    expect(await starts(dock)).toEqual([400, 200]);
  });

  it('puts splits of different widths at the same pixels', async () => {
    const dock = await mount(rows(PIXELS));
    await settle(dock, [300, 300]);
  });

  for (const dir of ['ltr', 'rtl'])
    it(`keeps the pixels with keyboard and code, ${dir}`, async () => {
      const dock = await mount(rows(PIXELS), dir);
      await settle(dock, [300, 300]);
      press(bar(dock, 1), dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
      await dock.updateComplete;
      await settle(dock, [305, 305]);
      await dock.setSizes('top', [0.4, 0.6]);
      await settle(dock, [400, 400]);
    });

  it('keeps the pixels when a split changes width, and on restore', async () => {
    const dock = await mount(rows(PIXELS));
    await settle(dock, [300, 300]);
    const saved = await dock.saveSizes();
    await dock.setSizes('lower', [0.8, 0.2]);
    await settle(dock, [300, 300]);
    await dock.setSizes('top', [0.2, 0.8]);
    await settle(dock, [200, 200]);
    await dock.restoreSizes(saved);
    await settle(dock, [300, 300]);
  });

  it('holds the group to the tighter limit in pixels', async () => {
    const dock = await mount(rows(PIXELS, PIXELS, {}, { maxSize: 400 }));
    await settle(dock, [300, 300]);
    press(bar(dock), 'End');
    await settle(dock, [400, 400]);
  });

  it('disables a group with no common position and warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const root = rows(PIXELS, PIXELS, { minSize: 600 }, { maxSize: 300 });
    // As a browser would draw it: the first pane at its minimum or more.
    (root.children[0] as { sizes: number[] }).sizes = [0.7, 0.3];
    const dock = await mount(root);
    press(bar(dock), 'ArrowRight');
    press(bar(dock, 1), 'ArrowLeft');
    await dock.setSizes('lower', [0.9, 0.1]);
    await new Promise((done) => setTimeout(done, 60));
    const about = warn.mock.calls.filter(([text]) =>
      String(text).includes('nothing in common'),
    );
    expect(about).toHaveLength(1);
  });

  it('takes the first unit of a group and says so once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const dock = await mount(rows(PIXELS, { linkUnit: 'percent' }));
    await settle(dock, [300, 300]);
    await dock.setSizes('top', [0.4, 0.6]);
    await settle(dock, [400, 400]);
    const about = warn.mock.calls.filter(([text]) =>
      String(text).includes('mixes units'),
    );
    expect(about).toHaveLength(1);
  });

  it('keeps everything when a listener refuses', async () => {
    const dock = await mount(rows(PIXELS));
    await settle(dock, [300, 300]);
    dock.addEventListener('war-before-resize', (e) => e.preventDefault());
    press(bar(dock), 'End');
    await dock.updateComplete;
    expect(await starts(dock)).toEqual([300, 300]);
  });

  it('leaves a collapsed member out and brings it back in place', async () => {
    const dock = await mount(rows(PIXELS, PIXELS, {}, { collapsible: true }));
    await settle(dock, [300, 300]);
    await dock.collapsePane('c');
    await dock.setSizes('top', [0.4, 0.6]);
    await dock.updateComplete;
    expect(await starts(dock)).toEqual([400, 0]);
    await dock.expandPane('c');
    await settle(dock, [400, 400]);
  });

  it('counts the splitters before it in the position', async () => {
    const link = { linkGroup: 'col', ...PIXELS };
    const three = split(
      'top',
      [0.2, 0.3, 0.5],
      [group('a'), group('b'), group('e')],
      { splitters: [{}, link] },
    );
    const two = split('low', [0.5, 0.5], [group('c'), group('d')], {
      splitters: [link],
    });
    const dock = await mount(
      split('root', [0.5, 0.5], [three, two], { orientation: 'vertical' }),
    );
    // 200 and 300 of panes, and the splitter between them.
    await vi.waitFor(async () =>
      expect((await widths(dock, 'low'))[0]).toBe(504),
    );
  });
});

describe('war-dock-manager splits that fill and follow', () => {
  const pair = (a: Options = {}, b: Options = {}, o: Options = {}) =>
    split('top', [0.5, 0.5], [group('a', a), group('b', b)], o);

  it('normalises percentages that add up to less than 100', async () => {
    const dock = await mount(pair({ size: '30%' }, { size: '30%' }));
    expect(await widths(dock, 'top')).toEqual([500, 500]);
  });

  it('lets the last pixel pane fill a split of pixel panes', async () => {
    const dock = await mount(pair({ size: '100px' }, { size: '100px' }));
    const flex = [
      ...dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell'),
    ].map((cell) => cell.style.flex);
    expect(flex).toEqual(['0 1 100px', '1 1 100px']);
  });

  it('ends a drag when a pane beside it turns fixed', async () => {
    const dock = await mount(pair());
    const seen: unknown[] = [];
    dock.addEventListener('war-resize-end', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    const sash = dock.shadowRoot!.querySelector('.sash')!;
    const send = (type: string, clientX: number) =>
      sash.dispatchEvent(
        new PointerEvent(type, { clientX, pointerId: 1, bubbles: true }),
      );
    send('pointerdown', 500);
    send('pointermove', 600);
    await vi.waitFor(async () =>
      expect((await widths(dock, 'top'))[0]).toBe(600),
    );
    dock.layout = {
      root: pair({ fixed: true }),
    } as unknown as DockLayout;
    await dock.updateComplete;
    send('pointermove', 700);
    await new Promise((done) => setTimeout(done, 40));
    expect((await widths(dock, 'top'))[0]).not.toBe(700);
    expect(dock.hasAttribute('data-resizing')).toBe(false);
  });

  it('previews every splitter a ghost push would move', async () => {
    const three = split(
      'top',
      [0.3, 0.3, 0.4],
      [group('a'), group('b', { minSize: 200 }), group('e')],
      { resizeMode: 'ghost', overflowMode: 'push' },
    );
    const dock = await mount(three);
    const [first, second] = [
      ...dock.shadowRoot!.querySelectorAll<HTMLElement>('.sash'),
    ];
    const send = (type: string, clientX: number) =>
      first!.dispatchEvent(
        new PointerEvent(type, { clientX, pointerId: 1, bubbles: true }),
      );
    send('pointerdown', 300);
    send('pointermove', 500);
    await vi.waitFor(() => expect(second!.style.transform).toContain('px'));
    expect(first!.style.transform).toBe('translateX(200px)');
    expect(parseFloat(second!.style.transform.slice(11))).toBeCloseTo(100, 1);
    send('pointerup', 500);
    expect(second!.style.transform).toBe('');
  });
});
