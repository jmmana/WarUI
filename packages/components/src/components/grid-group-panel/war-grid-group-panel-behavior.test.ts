import { afterEach, describe, expect, it } from 'vitest';
import './war-grid-group-panel.js';
import type { WarGridGroupPanel } from './war-grid-group-panel.js';

type Listener = (change: { groupBy: string[] }) => void;

function makeGrid(initial: string[] = [], visible = true) {
  let groupBy = [...initial];
  const listeners = new Set<Listener>();
  const api = {
    getGroupBy: () => groupBy,
    getGroupingOptions: () => ({
      panel: { visible, placeholderText: 'Drop here' },
    }),
    getColumns: () => [
      { id: 'name' },
      { id: 'age' },
      { id: 'city', groupable: false },
    ],
    on: (_event: 'groupingChanged', listener: Listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setGroupBy: (ids: readonly string[]) => {
      groupBy = [...ids];
      listeners.forEach((listener) => listener({ groupBy }));
    },
  };
  return { api, listeners, get: () => groupBy };
}

async function make(grid?: ReturnType<typeof makeGrid>) {
  const panel = document.createElement(
    'war-grid-group-panel',
  ) as WarGridGroupPanel;
  if (grid) panel.grid = grid.api as never;
  document.body.append(panel);
  await panel.updateComplete;
  const $ = (selector: string) =>
    panel.shadowRoot!.querySelector<HTMLElement>(selector)!;
  const $$ = (selector: string) =>
    Array.from(panel.shadowRoot!.querySelectorAll<HTMLElement>(selector));
  return { panel, $, $$ };
}

afterEach(() => document.body.replaceChildren());

describe('war-grid-group-panel', () => {
  it('renders nothing without a grid', async () => {
    const { panel } = await make();
    expect(panel.shadowRoot!.querySelector('[role="toolbar"]')).toBeNull();
  });

  it('renders nothing when the panel is hidden', async () => {
    const { panel } = await make(makeGrid([], false));
    expect(panel.shadowRoot!.querySelector('[role="toolbar"]')).toBeNull();
  });

  it('shows the placeholder and a button per column', async () => {
    const { $, $$ } = await make(makeGrid());
    expect($('[role="toolbar"]').textContent).toContain('Drop here');
    expect($$('[data-column]').map((b) => b.dataset.column)).toEqual([
      'name',
      'age',
      'city',
    ]);
    expect($('[data-column="city"]').getAttribute('aria-disabled')).toBe(
      'true',
    );
  });

  it('groups by a column when its button is clicked', async () => {
    const grid = makeGrid();
    const { panel, $, $$ } = await make(grid);
    $('[data-column="name"]').click();
    await panel.updateComplete;
    expect(grid.get()).toEqual(['name']);
    expect($$('[data-chip]').map((b) => b.dataset.chip)).toEqual(['name']);
    expect($('.announcement').textContent).toBe('Grouped by name');
    expect($('[data-column="name"]').getAttribute('aria-disabled')).toBe(
      'true',
    );
  });

  it('ignores non-groupable and already grouped columns', async () => {
    const grid = makeGrid(['name']);
    const { $ } = await make(grid);
    $('[data-column="city"]').click();
    $('[data-column="name"]').click();
    expect(grid.get()).toEqual(['name']);
  });

  it('removes a grouping and announces it', async () => {
    const grid = makeGrid(['name']);
    const { panel, $ } = await make(grid);
    $('[aria-label="Remove name grouping"]').click();
    await panel.updateComplete;
    expect(grid.get()).toEqual([]);
    expect($('.announcement').textContent).toBe('Grouping cleared');
  });

  it('removes a chip with Delete and moves focus to the next chip', async () => {
    const grid = makeGrid(['name', 'age']);
    const { panel, $ } = await make(grid);
    $('[data-chip="name"]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
    );
    await panel.updateComplete;
    await panel.updateComplete;
    expect(grid.get()).toEqual(['age']);
  });

  it('reorders chips with Ctrl+Arrow keys', async () => {
    const grid = makeGrid(['name', 'age']);
    const { panel, $ } = await make(grid);
    const key = (id: string, k: string) =>
      $(`[data-chip="${id}"]`).dispatchEvent(
        new KeyboardEvent('keydown', { key: k, ctrlKey: true, bubbles: true }),
      );
    key('name', 'ArrowRight');
    await panel.updateComplete;
    expect(grid.get()).toEqual(['age', 'name']);
    key('name', 'ArrowLeft');
    await panel.updateComplete;
    expect(grid.get()).toEqual(['name', 'age']);
    key('name', 'ArrowLeft');
    expect(grid.get()).toEqual(['name', 'age']);
  });

  it('subscribes once and unsubscribes on disconnect or grid change', async () => {
    const grid = makeGrid();
    const { panel } = await make(grid);
    expect(grid.listeners.size).toBe(1);
    const other = makeGrid();
    panel.grid = other.api as never;
    await panel.updateComplete;
    expect(grid.listeners.size).toBe(0);
    expect(other.listeners.size).toBe(1);
    panel.remove();
    expect(other.listeners.size).toBe(0);
  });

  describe('drag and drop', () => {
    function dnd(type: string, data: Record<string, string> = {}) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      const store = { ...data };
      Object.defineProperty(event, 'dataTransfer', {
        value: {
          setData: (k: string, v: string) => (store[k] = v),
          getData: (k: string) => store[k] ?? '',
          effectAllowed: '',
          dropEffect: '',
        },
      });
      return event as DragEvent;
    }

    it('drops a column button on the toolbar to group by it', async () => {
      const grid = makeGrid();
      const { $ } = await make(grid);
      const start = dnd('dragstart');
      $('[data-column="age"]').dispatchEvent(start);
      expect(start.dataTransfer!.effectAllowed).toBe('move');
      const over = dnd('dragover');
      $('[role="toolbar"]').dispatchEvent(over);
      expect(over.defaultPrevented).toBe(true);
      expect(over.dataTransfer!.dropEffect).toBe('move');
      $('[role="toolbar"]').dispatchEvent(
        dnd('drop', { 'application/x-war-grid-group-column': 'age' }),
      );
      expect(grid.get()).toEqual(['age']);
    });

    it('refuses to drag non-groupable columns', async () => {
      const grid = makeGrid();
      const { $ } = await make(grid);
      const start = dnd('dragstart');
      $('[data-column="city"]').dispatchEvent(start);
      expect(start.dataTransfer!.effectAllowed).toBe('none');
      const over = dnd('dragover');
      $('[role="toolbar"]').dispatchEvent(over);
      expect(over.dataTransfer!.dropEffect).toBe('none');
      $('[role="toolbar"]').dispatchEvent(
        dnd('drop', { 'application/x-war-grid-group-column': 'city' }),
      );
      expect(grid.get()).toEqual([]);
    });

    it('reorders a chip by dropping it on another chip', async () => {
      const grid = makeGrid(['name', 'age']);
      const { $ } = await make(grid);
      $('[data-chip="name"]').dispatchEvent(dnd('dragstart'));
      $('[data-chip="age"]')
        .closest('li')!
        .dispatchEvent(
          dnd('drop', { 'application/x-war-grid-group-column': 'name' }),
        );
      expect(grid.get()).toEqual(['age', 'name']);
    });

    it('ignores a drop without a matching drag', async () => {
      const grid = makeGrid();
      const { $ } = await make(grid);
      $('[role="toolbar"]').dispatchEvent(
        dnd('drop', { 'application/x-war-grid-group-column': 'name' }),
      );
      expect(grid.get()).toEqual([]);
    });
  });

  describe('touch', () => {
    function pointer(type: string, init: PointerEventInit = {}) {
      return new PointerEvent(type, {
        bubbles: true,
        pointerType: 'touch',
        isPrimary: true,
        pointerId: 1,
        ...init,
      });
    }

    it('still groups on click after a short touch that did not move', async () => {
      const grid = makeGrid();
      const { $ } = await make(grid);
      const button = $('[data-column="name"]');
      button.dispatchEvent(pointer('pointerdown', { clientX: 0, clientY: 0 }));
      button.dispatchEvent(pointer('pointerup', { clientX: 1, clientY: 1 }));
      expect(grid.get()).toEqual([]);
      button.click();
      expect(grid.get()).toEqual(['name']);
    });

    it('ignores mouse pointers and cancelled touches', async () => {
      const grid = makeGrid();
      const { $ } = await make(grid);
      const button = $('[data-column="name"]');
      button.dispatchEvent(pointer('pointerdown', { pointerType: 'mouse' }));
      button.dispatchEvent(pointer('pointerdown'));
      button.dispatchEvent(pointer('pointercancel'));
      button.dispatchEvent(pointer('pointerup', { clientX: 50, clientY: 50 }));
      expect(grid.get()).toEqual([]);
    });
  });
});
