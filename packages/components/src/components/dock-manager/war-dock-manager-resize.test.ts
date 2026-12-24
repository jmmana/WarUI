import { afterEach, describe, expect, it } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

afterEach(() => document.body.replaceChildren());

const group = (id: string): DockNode => ({
  type: 'tabs',
  id,
  activePaneId: `${id}-1`,
  panes: [{ id: `${id}-1`, kind: 'tool', title: id }],
});

const layout = (orientation = 'horizontal'): DockLayout => ({
  root: {
    type: 'split',
    id: 'root',
    orientation,
    sizes: [0.3, 0.7],
    children: [group('a'), group('b')],
  },
});

async function mount(value = layout()): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = value;
  document.body.append(dock);
  await dock.updateComplete;
  await dock.updateComplete;
  return dock;
}

const sash = (dock: WarDockManager): HTMLElement =>
  dock.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
const sizes = (dock: WarDockManager): number[] =>
  dock.getLayout()!.root['sizes'] as number[];
const press = (dock: WarDockManager, key: string, init = {}) =>
  sash(dock).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    }),
  );
const record = (dock: WarDockManager): [string, Record<string, unknown>][] => {
  const log: [string, Record<string, unknown>][] = [];
  for (const type of ['war-resize-start', 'war-resize', 'war-resize-end'])
    dock.addEventListener(type, (event) =>
      log.push([type, (event as CustomEvent<Record<string, unknown>>).detail]),
    );
  return log;
};

describe('war-dock-manager resize', () => {
  it('drags once per frame and Escape puts the sizes back', async () => {
    const dock = await mount();
    for (const cell of dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell'))
      cell.getBoundingClientRect = () => ({ width: 50, height: 50 }) as DOMRect;
    const log = record(dock);
    const send = (type: string, clientX: number, pointerId = 1) =>
      sash(dock).dispatchEvent(
        new PointerEvent(type, { clientX, pointerId, bubbles: true }),
      );
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    send('pointerdown', 30);
    send('pointerdown', 90, 2);
    send('pointermove', 35);
    send('pointermove', 40);
    await frame();
    expect(sizes(dock)[0]).toBeCloseTo(0.4);
    expect(log.map(([type]) => type)).toEqual([
      'war-resize-start',
      'war-resize',
    ]);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(sizes(dock)).toEqual([0.3, 0.7]);
    expect(log.at(-1)![1]).toMatchObject({
      source: 'pointer',
      cancelled: true,
      sizesAfter: [0.3, 0.7],
    });
    expect(dock.hasAttribute('data-resizing')).toBe(false);
    send('pointerdown', 30);
    send('pointerup', 20);
    expect(sizes(dock)[0]).toBeCloseTo(0.2);
    expect(log.at(-1)![1]['cancelled']).toBe(false);
  });

  it('loads a saved 2.0.0 layout as before', async () => {
    const saved =
      '{"root":{"type":"split","id":"root","orientation":"horizontal","sizes":[0.25,0.75],' +
      '"children":[{"type":"tabs","id":"a","size":2,"activePaneId":"p","panes":[{"id":"p","kind":"tool","title":"P"}]},' +
      '{"type":"tabs","id":"b","activePaneId":"q","panes":[{"id":"q","kind":"document","title":"Q"}]}]}}';
    const dock = await mount(JSON.parse(saved) as DockLayout);
    expect(JSON.stringify(dock.getLayout())).toBe(saved);
  });

  it('describes the splitter', async () => {
    const dock = await mount();
    const bar = sash(dock);
    expect(bar.getAttribute('aria-valuenow')).toBe('30');
    expect(bar.getAttribute('aria-valuemin')).toBe('5');
    expect(bar.getAttribute('aria-valuemax')).toBe('95');
    expect(bar.getAttribute('aria-valuetext')).toBe('30%');
    const controlled = bar.getAttribute('aria-controls')!;
    expect(dock.shadowRoot!.querySelector(`#${controlled}`)).not.toBeNull();
  });

  it('moves with the arrows of its own axis, with one event of each', async () => {
    const dock = await mount();
    const log = record(dock);
    press(dock, 'ArrowDown');
    expect(sizes(dock)).toEqual([0.3, 0.7]);
    expect(log).toHaveLength(0);
    press(dock, 'ArrowRight', { shiftKey: true });
    await dock.updateComplete;
    expect(sizes(dock)[0]).toBeCloseTo(0.4);
    expect(log.map(([type]) => type)).toEqual([
      'war-resize-start',
      'war-resize',
      'war-resize-end',
    ]);
    expect(log[2]![1]).toMatchObject({
      splitterId: 'root:0',
      source: 'keyboard',
      sizesBefore: [0.3, 0.7],
      cancelled: false,
    });
  });

  it('uses the steps given, Home, End and up and down on a vertical split', async () => {
    const dock = await mount(layout('vertical'));
    dock.keyboardStep = 5;
    press(dock, 'ArrowLeft');
    expect(sizes(dock)[0]).toBe(0.3);
    press(dock, 'ArrowDown');
    expect(sizes(dock)[0]).toBeCloseTo(0.35);
    press(dock, 'Home');
    expect(sizes(dock)[0]).toBeCloseTo(0.05);
    press(dock, 'End');
    expect(sizes(dock)[0]).toBeCloseTo(0.95);
  });

  it('mirrors the arrows from right to left', async () => {
    const dock = await mount();
    dock.style.direction = 'rtl';
    await dock.updateComplete;
    press(dock, 'ArrowRight');
    expect(sizes(dock)[0]).toBeCloseTo(0.29);
  });

  it('keeps a resize inside its own split, six levels deep', async () => {
    let node: Record<string, unknown> = group('leaf');
    for (let level = 1; level <= 6; level += 1)
      node = {
        type: 'split',
        id: `s${level}`,
        orientation: level % 2 ? 'vertical' : 'horizontal',
        sizes: [0.5, 0.5],
        children: [group(`g${level}`), node],
      };
    const dock = await mount({ root: node } as unknown as DockLayout);
    const bars = dock.shadowRoot!.querySelectorAll<HTMLElement>('.sash');
    expect(bars).toHaveLength(6);
    const log = record(dock);
    bars[5]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
    );
    expect(log[0]![1]['splitId']).toBe('s1');
    expect(dock.getLayout()!.root['sizes']).toEqual([0.5, 0.5]);
  });

  it('sets sizes from code and rejects what it cannot use', async () => {
    const dock = await mount();
    const log = record(dock);
    await expect(dock.setSizes('root', [1, 3])).resolves.toEqual([0.25, 0.75]);
    expect(sizes(dock)).toEqual([0.25, 0.75]);
    expect(log[1]![1]['source']).toBe('api');
    await expect(dock.setSizes('none', [1, 1])).rejects.toThrow(RangeError);
    await expect(dock.setSizes('root', [1])).rejects.toThrow(RangeError);
  });
});
