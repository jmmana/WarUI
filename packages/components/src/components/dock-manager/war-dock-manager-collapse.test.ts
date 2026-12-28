import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import { setDevMode } from '../../base/dev-warn.js';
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

const frame = () =>
  new Promise((done) => requestAnimationFrame(() => done(undefined)));

/** Mounts a split whose panes measure `size` pixels each. */
async function mount(
  children: Options[],
  sizes: number[],
  split: Options = {},
  size = 100,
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
  for (const cell of cells(dock))
    cell.getBoundingClientRect = () =>
      ({ width: size, height: size }) as DOMRect;
  return dock;
}

const bar = (dock: WarDockManager, i = 0): HTMLElement =>
  dock.shadowRoot!.querySelectorAll<HTMLElement>('.sash')[i]!;
const cells = (dock: WarDockManager): HTMLElement[] => [
  ...dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell'),
];
const child = (dock: WarDockManager, i: number) =>
  dock.getLayout()!.root.children![i] as unknown as Options;
const sizes = (dock: WarDockManager): number[] =>
  dock.getLayout()!.root['sizes'] as number[];
const send = (target: HTMLElement, type: string, init: PointerEventInit = {}) =>
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, pointerId: 1, ...init }),
  );
const enter = (dock: WarDockManager) =>
  bar(dock).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
const record = (dock: WarDockManager, types: string[]) => {
  const log: [string, Record<string, unknown>][] = [];
  for (const type of types)
    dock.addEventListener(type, (event) =>
      log.push([type, (event as CustomEvent<Record<string, unknown>>).detail]),
    );
  return log;
};

describe('war-dock-manager collapse', () => {
  it('collapses on Enter and double click and restores the size', async () => {
    const dock = await mount([{ collapsible: true }, {}], [0.3, 0.7]);
    const log = record(dock, ['war-collapse', 'war-expand']);
    expect(bar(dock).getAttribute('aria-expanded')).toBe('true');
    enter(dock);
    await dock.updateComplete;
    expect(child(dock, 0)['collapsed']).toBe(true);
    expect(sizes(dock)).toEqual([0.3, 0.7]);
    expect(cells(dock)[0]!.style.flex).toBe('0 0 0px');
    expect(cells(dock)[1]!.style.flex).toBe('1 1 0%');
    expect(bar(dock).getAttribute('aria-expanded')).toBe('false');
    bar(dock).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await dock.updateComplete;
    await frame();
    expect(child(dock, 0)['collapsed']).toBeUndefined();
    expect(log.map(([type]) => type)).toEqual(['war-collapse', 'war-expand']);
    expect(log[0]![1]).toMatchObject({ nodeId: 'g0', source: 'keyboard' });
  });

  it('lets collapseOnDoubleClick stop only the double click', async () => {
    const dock = await mount([{ collapsible: true }, {}], [0.3, 0.7]);
    dock.collapseOnDoubleClick = false;
    bar(dock).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(child(dock, 0)['collapsed']).toBeUndefined();
    enter(dock);
    expect(child(dock, 0)['collapsed']).toBe(true);
  });

  it('collapses and expands from code, unless refused', async () => {
    const dock = await mount([{}, { collapsible: true }], [0.5, 0.5]);
    const stop = (event: Event) => event.preventDefault();
    dock.addEventListener('war-before-collapse', stop);
    await expect(dock.collapsePane('g1')).resolves.toBe(false);
    dock.removeEventListener('war-before-collapse', stop);
    await expect(dock.collapsePane('g1')).resolves.toBe(true);
    await expect(dock.collapsePane('g1')).resolves.toBe(false);
    await expect(dock.expandPane('g1')).resolves.toBe(true);
    await expect(dock.collapsePane('none')).rejects.toThrow(RangeError);
  });

  it('collapses on release below the threshold and expands by dragging', async () => {
    const dock = await mount(
      [{ collapsible: true, collapseThreshold: 40, minSize: 60 }, {}],
      [0.5, 0.5],
    );
    send(bar(dock), 'pointerdown', { clientX: 100 });
    send(bar(dock), 'pointermove', { clientX: 25 });
    await frame();
    expect(bar(dock).hasAttribute('data-collapse-preview')).toBe(true);
    send(bar(dock), 'pointerup', { clientX: 25 });
    await dock.updateComplete;
    expect(child(dock, 0)['collapsed']).toBe(true);
    send(bar(dock), 'pointerdown', { clientX: 0 });
    send(bar(dock), 'pointermove', { clientX: 80 });
    await frame();
    // Past the minimum the splitter stays under the pointer.
    send(bar(dock), 'pointermove', { clientX: 90 });
    await frame();
    send(bar(dock), 'pointerup', { clientX: 80 });
    expect(child(dock, 0)['collapsed']).toBeUndefined();
  });

  it('runs equalize, reset and none, and can be prevented', async () => {
    const dock = await mount([{}, {}, {}], [0.2, 0.5, 0.3]);
    // These actions read the pixels, so the fake ones follow the shares.
    cells(dock).forEach((cell, i) => {
      cell.getBoundingClientRect = () =>
        ({ width: sizes(dock)[i]! * 300, height: 100 }) as DOMRect;
    });
    const press = () =>
      bar(dock).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    dock.doubleClickAction = 'none';
    const log = record(dock, ['war-splitter-dblclick']);
    press();
    expect(sizes(dock)).toEqual([0.2, 0.5, 0.3]);
    expect(log).toHaveLength(1);
    dock.doubleClickAction = 'equalize';
    press();
    expect(sizes(dock)[0]).toBeCloseTo(sizes(dock)[1]!);
    dock.doubleClickAction = 'reset';
    press();
    expect(sizes(dock)[0]! / sizes(dock)[1]!).toBeCloseTo(0.4);
    dock.addEventListener('war-splitter-dblclick', (e) => e.preventDefault());
    dock.doubleClickAction = 'equalize';
    press();
    expect(sizes(dock)[0]! / sizes(dock)[1]!).toBeCloseTo(0.4);
  });

  it('refuses or changes a proposal through war-before-resize', async () => {
    const dock = await mount([{}, {}], [0.5, 0.5]);
    dock.vetoMessage = 'Not allowed';
    const log = record(dock, ['war-resize-rejected', 'war-resize']);
    const refuse = (event: Event) => event.preventDefault();
    dock.addEventListener('war-before-resize', refuse);
    bar(dock).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await dock.updateComplete;
    expect(sizes(dock)).toEqual([0.5, 0.5]);
    expect(log.map(([type]) => type)).toEqual(['war-resize-rejected']);
    expect(dock.shadowRoot!.querySelector('.live')!.textContent).toContain(
      'Not allowed',
    );
    await expect(dock.setSizes('root', [1, 3])).rejects.toThrow('refused');
    dock.removeEventListener('war-before-resize', refuse);
    dock.addEventListener('war-before-resize', (event) => {
      const { detail } = event as CustomEvent<{
        setSizes(shares: number[]): void;
      }>;
      detail.setSizes([0.6, 0.4]);
    });
    await dock.setSizes('root', [9, 1]);
    expect(sizes(dock)[0]).toBeCloseTo(0.6);
  });

  it('pushes the next panes and lists them', async () => {
    const min = { minSize: 50 };
    const dock = await mount([min, min, min], [1, 1, 1], {
      overflowMode: 'push',
    });
    const log = record(dock, ['war-resize']);
    bar(dock).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    expect(log[0]![1]['pushed']).toEqual([2]);
    expect(log[0]![1]['pixelsAfter']).toEqual([200, 50, 50]);
  });

  it('moves focus to the splitter when its pane is collapsed', async () => {
    const dock = await mount([{ collapsible: true }, {}], [0.5, 0.5]);
    const field = document.createElement('input');
    field.slot = 'g0-1';
    dock.append(field);
    field.focus();
    await dock.collapsePane('g0');
    expect(dock.shadowRoot!.activeElement).toBe(bar(dock));
  });

  it('holds a threshold to the minimum and says so', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const dock = await mount(
      [{ collapsible: true, minSize: 60, collapseThreshold: 90 }, {}],
      [0.5, 0.5],
    );
    send(bar(dock), 'pointerdown', { clientX: 100 });
    send(bar(dock), 'pointerup', { clientX: 75 });
    expect(child(dock, 0)['collapsed']).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('collapseThreshold'),
    );
    warn.mockRestore();
    setDevMode(false);
  });
});
