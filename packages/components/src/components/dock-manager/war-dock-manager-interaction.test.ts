import { afterEach, describe, expect, it } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

const layout = (): DockLayout => ({
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.5, 0.5],
    children: [
      {
        type: 'tabs',
        id: 'a',
        activePaneId: 'p1',
        panes: [
          { id: 'p1', kind: 'tool', title: 'One' },
          { id: 'p2', kind: 'tool', title: 'Two' },
          { id: 'p3', kind: 'tool', title: 'Three' },
        ],
      },
      {
        type: 'tabs',
        id: 'b',
        activePaneId: 'p4',
        panes: [{ id: 'p4', kind: 'tool', title: 'Four' }],
      },
    ],
  },
});

async function mount(
  setup?: (dock: WarDockManager) => void,
): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = layout();
  setup?.(dock);
  document.body.append(dock);
  await dock.updateComplete;
  return dock;
}

const tab = (dock: WarDockManager, id: string): HTMLElement =>
  dock.shadowRoot?.querySelector(`[data-tab=${id}]`) as HTMLElement;

const key = (
  dock: WarDockManager,
  id: string,
  init: KeyboardEventInit,
): void => {
  tab(dock, id).dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
  );
};

const firstIds = (dock: WarDockManager): string[] =>
  (dock.getLayout()?.root.children?.[0]?.panes ?? []).map((p) => p.id);

afterEach(() => document.body.replaceChildren());

describe('war-dock-manager keyboard', () => {
  it('moves between tabs with arrows, Home and End', async () => {
    const dock = await mount();
    key(dock, 'p1', { key: 'ArrowRight' });
    expect(dock.getLayout()?.root.children?.[0]?.activePaneId).toBe('p2');
    key(dock, 'p2', { key: 'End' });
    expect(dock.getLayout()?.root.children?.[0]?.activePaneId).toBe('p3');
    key(dock, 'p3', { key: 'ArrowRight' });
    expect(dock.getLayout()?.root.children?.[0]?.activePaneId).toBe('p1');
    key(dock, 'p1', { key: 'ArrowLeft' });
    expect(dock.getLayout()?.root.children?.[0]?.activePaneId).toBe('p3');
    key(dock, 'p3', { key: 'Home' });
    expect(dock.getLayout()?.root.children?.[0]?.activePaneId).toBe('p1');
  });

  it('uses up and down arrows when the tabs are vertical', async () => {
    const dock = await mount((d) => {
      d.tabPosition = 'left';
    });
    key(dock, 'p1', { key: 'ArrowDown' });
    expect(dock.getLayout()?.root.children?.[0]?.activePaneId).toBe('p2');
    key(dock, 'p2', { key: 'ArrowUp' });
    expect(dock.getLayout()?.root.children?.[0]?.activePaneId).toBe('p1');
  });

  it('reorders with Alt+Arrow and ignores unrelated keys', async () => {
    const dock = await mount();
    key(dock, 'p1', { key: 'ArrowRight', altKey: true });
    expect(firstIds(dock)).toEqual(['p2', 'p1', 'p3']);
    key(dock, 'p1', { key: 'a' });
    expect(firstIds(dock)).toEqual(['p2', 'p1', 'p3']);
  });

  it('closes with Delete only when close buttons are on', async () => {
    const dock = await mount((d) => {
      d.closeButtons = false;
    });
    key(dock, 'p1', { key: 'Delete' });
    expect(firstIds(dock)).toHaveLength(3);
    dock.closeButtons = true;
    await dock.updateComplete;
    key(dock, 'p1', { key: 'Delete' });
    expect(firstIds(dock)).toEqual(['p2', 'p3']);
  });

  it('closes with the close button and the middle button when enabled', async () => {
    const dock = await mount((d) => {
      d.closeButtons = true;
      d.middleClickClose = true;
    });
    (dock.shadowRoot?.querySelector('.tab-close') as HTMLElement).click();
    expect(firstIds(dock)).toHaveLength(2);
    await dock.updateComplete;
    tab(dock, 'p2').parentElement?.dispatchEvent(
      new MouseEvent('auxclick', {
        button: 1,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(firstIds(dock)).toEqual(['p3']);
  });

  it('does not close with the middle button when disabled', async () => {
    const dock = await mount((d) => {
      d.middleClickClose = false;
    });
    tab(dock, 'p2').parentElement?.dispatchEvent(
      new MouseEvent('auxclick', { button: 1, bubbles: true }),
    );
    expect(firstIds(dock)).toHaveLength(3);
  });
});

describe('war-dock-manager splitters', () => {
  it('resizes a splitter with the keyboard', async () => {
    const dock = await mount();
    const sash = dock.shadowRoot?.querySelector(
      '[role=separator]',
    ) as HTMLElement;
    sash.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
      }),
    );
    const sizes = dock.getLayout()?.root['sizes'] as number[];
    expect(sizes[0]).toBeGreaterThan(0.5);
    expect(sizes[0]! + sizes[1]!).toBeCloseTo(1);
  });

  it('ignores keys that do not resize', async () => {
    const dock = await mount();
    const sash = dock.shadowRoot?.querySelector(
      '[role=separator]',
    ) as HTMLElement;
    sash.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'x', bubbles: true }),
    );
    expect(dock.getLayout()?.root['sizes']).toEqual([0.5, 0.5]);
  });

  it('flips the arrow direction in right-to-left', async () => {
    const dock = await mount((d) => {
      d.dir = 'rtl';
    });
    const sash = dock.shadowRoot?.querySelector(
      '[role=separator]',
    ) as HTMLElement;
    sash.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
      }),
    );
    const sizes = dock.getLayout()?.root['sizes'] as number[];
    expect(sizes[0]).not.toBe(0.5);
  });

  it('does nothing on pointer down when the container has no size', async () => {
    const dock = await mount();
    const sash = dock.shadowRoot?.querySelector(
      '[role=separator]',
    ) as HTMLElement;
    sash.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 10, bubbles: true }),
    );
    expect(dock.getLayout()?.root['sizes']).toEqual([0.5, 0.5]);
  });
});

describe('war-dock-manager drag and drop', () => {
  it('reorders tabs by dropping on another tab', async () => {
    const dock = await mount();
    const from = tab(dock, 'p1').parentElement as HTMLElement;
    const to = tab(dock, 'p3').parentElement as HTMLElement;
    from.dispatchEvent(new Event('dragstart', { bubbles: true }));
    to.dispatchEvent(
      new Event('dragover', { bubbles: true, cancelable: true }),
    );
    to.dispatchEvent(new Event('drop', { bubbles: true, cancelable: true }));
    expect(firstIds(dock)).not.toEqual(['p1', 'p2', 'p3']);
    from.dispatchEvent(new Event('dragend', { bubbles: true }));
  });

  it('moves a tab to another group by dropping on its tab', async () => {
    const dock = await mount();
    const moved: unknown[] = [];
    dock.addEventListener('war-pane-dock', (e) =>
      moved.push((e as CustomEvent).detail),
    );
    const from = tab(dock, 'p1').parentElement as HTMLElement;
    const to = tab(dock, 'p4').parentElement as HTMLElement;
    from.dispatchEvent(new Event('dragstart', { bubbles: true }));
    to.dispatchEvent(
      new Event('dragover', { bubbles: true, cancelable: true }),
    );
    to.dispatchEvent(new Event('drop', { bubbles: true, cancelable: true }));
    expect(moved).toHaveLength(1);
    expect(firstIds(dock)).toEqual(['p2', 'p3']);
  });

  it('docks a tab into a drop zone of a group', async () => {
    const dock = await mount();
    const from = tab(dock, 'p1').parentElement as HTMLElement;
    from.dispatchEvent(new Event('dragstart', { bubbles: true }));
    await dock.updateComplete;
    const group = dock.shadowRoot?.querySelector(
      '[data-group=b]',
    ) as HTMLElement;
    group.dispatchEvent(
      new Event('dragover', { bubbles: true, cancelable: true }),
    );
    await dock.updateComplete;
    const zone = group.querySelector('[data-zone=right]') as HTMLElement;
    zone.dispatchEvent(new Event('dragenter', { bubbles: true }));
    zone.dispatchEvent(
      new Event('dragover', { bubbles: true, cancelable: true }),
    );
    zone.dispatchEvent(new Event('drop', { bubbles: true, cancelable: true }));
    expect(firstIds(dock)).toEqual(['p2', 'p3']);
  });
});

describe('war-dock-manager groups', () => {
  it('maximizes and restores a group with events', async () => {
    const dock = await mount((d) => {
      d.maximizable = true;
    });
    const events: unknown[] = [];
    dock.addEventListener('war-maximize', (e) =>
      events.push((e as CustomEvent).detail),
    );
    dock.maximize('a');
    dock.maximize('a');
    dock.maximize(null);
    expect(events).toEqual([
      { groupId: 'a', maximized: true },
      { groupId: null, maximized: false },
    ]);
  });

  it('reports layout changes and the text summary', async () => {
    const dock = await mount();
    const changes: unknown[] = [];
    dock.addEventListener('war-layout-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    dock.activatePane('p2');
    expect(changes.length).toBeGreaterThan(0);
    expect(dock.asText().length).toBeGreaterThan(0);
  });

  it('docks a floating pane back and fires the float event', async () => {
    const dock = await mount();
    const events: unknown[] = [];
    dock.addEventListener('war-pane-float', (e) =>
      events.push((e as CustomEvent).detail),
    );
    expect(dock.float('p1', { x: 5, y: 5, width: 200, height: 100 })).toBe(
      true,
    );
    await dock.updateComplete;
    expect(dock.dockFloating('p1', 'b')).toBe(true);
    expect(events).toEqual([
      { paneId: 'p1', floating: true },
      { paneId: 'p1', floating: false },
    ]);
    expect(dock.float('missing')).toBe(false);
  });

  it('refuses invalid docking and works without a layout', async () => {
    const dock = document.createElement('war-dock-manager');
    document.body.append(dock);
    await dock.updateComplete;
    expect(dock.getLayout()).toBeNull();
    expect(dock.activatePane('p1')).toBe(false);
    expect(dock.dock('p1', 'a', 'left')).toBe(false);
    expect(dock.float('p1')).toBe(false);
    expect(dock.dockFloating('p1', 'a')).toBe(false);
    expect(dock.closePane('p1')).toBe(false);
  });

  it('renders the overflow menu when the menu feature is loaded', async () => {
    const dock = await mount((d) => {
      d.overflow = 'menu';
    });
    await new Promise((r) => setTimeout(r, 50));
    await dock.updateComplete;
    expect(dock.shadowRoot?.querySelectorAll('[role=tab]').length).toBe(4);
  });
});
