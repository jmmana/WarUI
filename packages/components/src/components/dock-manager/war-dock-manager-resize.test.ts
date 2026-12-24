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

/** jsdom lays nothing out: give the two panes the pixels of their shares. */
const fakeLayout = (dock: WarDockManager): void =>
  dock.shadowRoot!.querySelectorAll<HTMLElement>('.cell').forEach((cell, i) => {
    cell.getBoundingClientRect = () =>
      ({ width: [30, 70][i], height: [30, 70][i] }) as DOMRect;
  });

describe('war-dock-manager resize', () => {
  it('drags once per frame and Escape puts the sizes back', async () => {
    const dock = await mount();
    fakeLayout(dock);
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

  it('does nothing at a limit', async () => {
    const dock = await mount();
    press(dock, 'Home');
    const log = record(dock);
    const changed: unknown[] = [];
    dock.addEventListener('war-layout-change', (event) => changed.push(event));
    press(dock, 'Home');
    press(dock, 'ArrowLeft');
    expect(log).toHaveLength(0);
    expect(changed).toHaveLength(0);
  });

  it('controls a pane whatever the split id', async () => {
    const value = layout();
    value.root.id = 'main area';
    const dock = await mount(value);
    const controlled = sash(dock).getAttribute('aria-controls')!;
    expect(controlled).not.toContain(' ');
    expect(dock.shadowRoot!.querySelector(`#${controlled}`)).not.toBeNull();
  });

  it.each(['at once', 'a frame later'])(
    'keeps dragging when the app sends the layout back %s',
    async (when) => {
      const dock = await mount();
      fakeLayout(dock);
      const frame = () =>
        new Promise((done) => requestAnimationFrame(() => done(undefined)));
      dock.addEventListener('war-layout-change', (event) => {
        const next = (event as CustomEvent<{ layout: DockLayout }>).detail
          .layout;
        if (when === 'at once') dock.layout = next;
        else requestAnimationFrame(() => (dock.layout = next));
      });
      const log = record(dock);
      const send = (type: string, clientX: number) =>
        sash(dock).dispatchEvent(
          new PointerEvent(type, { clientX, pointerId: 1, bubbles: true }),
        );
      const drag = async () => {
        send('pointerdown', 30);
        for (const x of [35, 40, 45]) {
          send('pointermove', x);
          await frame();
          await frame();
          await dock.updateComplete;
        }
      };
      await drag();
      expect(sizes(dock)[0]).toBeCloseTo(0.45);
      send('pointerup', 45);
      await frame();
      await frame();
      expect(sizes(dock)[0]).toBeCloseTo(0.45);
      expect(log.filter(([type]) => type === 'war-resize-end')).toHaveLength(1);
      await dock.setSizes('root', [3, 7]);
      await frame();
      await frame();
      await drag();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await frame();
      await frame();
      await dock.updateComplete;
      expect(sizes(dock)[0]).toBeCloseTo(0.3);
      expect(log.at(-1)![1]).toMatchObject({ cancelled: true });
    },
  );

  it('drops a drag when its split changes', async () => {
    const dock = await mount();
    fakeLayout(dock);
    const log = record(dock);
    const send = (type: string, clientX: number) =>
      sash(dock).dispatchEvent(
        new PointerEvent(type, { clientX, pointerId: 1, bubbles: true }),
      );
    send('pointerdown', 30);
    send('pointermove', 40);
    await new Promise((done) => requestAnimationFrame(() => done(undefined)));
    dock.layout = layout('vertical');
    await dock.updateComplete;
    expect(log.at(-1)![0]).toBe('war-resize-end');
    expect(dock.hasAttribute('data-resizing')).toBe(false);
  });
});
