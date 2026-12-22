/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(editing = {}, rows = 6): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  element.editing = { editableFields: ['name'], ...editing };
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const q = (element: WarDataView, sel: string): HTMLElement | null =>
  element.shadowRoot!.querySelector(sel);
const rows = (element: WarDataView): number =>
  element.shadowRoot!.querySelectorAll('[role="row"]').length;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A08 delete', () => {
  it('DATA-A08-F08 confirms, vetoes, filters, soft deletes and handles Delete key', async () => {
    const element = await make({ confirmDelete: true });
    const done = vi.fn();
    element.addEventListener('war-items-delete', (e) =>
      done((e as CustomEvent).detail),
    );
    expect(element.deleteItems([1, 2, 3])).toBe(true);
    await element.updateComplete;
    const dialog = q(element, '[role="alertdialog"]')!;
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy();
    expect(q(element, '[part="confirm-message"]')!.textContent).toBe(
      'Delete 3 items?',
    );
    q(element, '[part="confirm-cancel"]')!.click();
    await element.updateComplete;
    expect(q(element, '[role="alertdialog"]')).toBeNull();
    expect(rows(element)).toBe(6);
    element.deleteItems([1]);
    await element.updateComplete;
    expect(q(element, '[part="confirm-message"]')!.textContent).toBe(
      'Delete "Item 1"?',
    );
    q(element, '[part="confirm-accept"]')!.click();
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    expect(done).toHaveBeenCalledTimes(1);
    expect((element as any).announcement).toBe('1 item deleted');
  });
  it('DATA-A08-F08 veto, filter, canDelete, immediate and soft modes', async () => {
    const element = await make({
      canDelete: (item: any) => item.id !== 0,
    });
    element.addEventListener('war-before-items-delete', (e) => {
      const detail = (e as CustomEvent).detail;
      if (detail.keys.includes(5)) e.preventDefault();
      detail.keys = detail.keys.filter((k: number) => k !== 4);
    });
    expect(element.deleteItems([5])).toBe(false);
    expect(element.deleteItems([0])).toBe(false);
    element.deleteItems([3, 4]);
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    const soft = await make({ softDelete: true });
    soft.deleteItems([2]);
    await soft.updateComplete;
    expect(soft.shadowRoot!.querySelector('[data-deleted]')).not.toBeNull();
    expect(rows(soft)).toBe(6);
  });
  it('DATA-A08-F08 Delete key ignores editors and deletes the focused row', async () => {
    const element = await make({});
    const row =
      element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[2]!;
    row.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Delete',
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    const off = await make({ deleteKey: false });
    off
      .shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[0]!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
      );
    await off.updateComplete;
    expect(rows(off)).toBe(6);
  });
});

describe('WarDataView DATA-A08 batch', () => {
  const edit = async (
    element: WarDataView,
    index: number,
    value: string,
  ): Promise<void> => {
    element
      .shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')
      [index]!.click();
    await element.updateComplete;
    const field = q(element, '[part="editor-input"]') as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await element.updateComplete;
  };
  it('DATA-A08-F09 collapses create-then-delete and saves one change set', async () => {
    const batchSave = vi.fn<(changes: unknown) => Promise<void>>(() =>
      Promise.resolve(),
    );
    const element = await make({ batchEdit: true, batchSave });
    const save = q(element, '[part="batch-save"]') as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    await edit(element, 1, 'Renamed');
    element.deleteItems([4]);
    const id = element.addItem()!;
    await element.updateComplete;
    const field = q(element, '[part="editor-input"]') as HTMLInputElement;
    field.value = 'Fresh';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await element.updateComplete;
    const set: any = element.getChangeSet();
    expect(set.created).toHaveLength(1);
    expect(set.updated).toHaveLength(1);
    expect(set.deleted).toEqual([4]);
    element.deleteItems([id]);
    expect((element.getChangeSet() as any).created).toHaveLength(0);
    expect(await element.saveChanges()).toBe(true);
    expect(batchSave).toHaveBeenCalledTimes(1);
    expect(batchSave.mock.calls[0]![0]).toMatchObject({ deleted: [4] });
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    expect(element.isDirty()).toBe(false);
  });
  it('DATA-A08-F09 failure keeps changes and cancel restores the snapshot', async () => {
    const element = await make({
      batchEdit: true,
      batchSave: async () => {
        throw new Error('down');
      },
    });
    const errors = vi.fn();
    element.addEventListener('war-batch-save-error', errors);
    await edit(element, 2, 'Changed');
    element.deleteItems([0]);
    expect(await element.saveChanges()).toBe(false);
    expect(errors).toHaveBeenCalled();
    expect(element.isDirty()).toBe(true);
    await element.updateComplete;
    expect(q(element, '[part="batch-errors"]')).not.toBeNull();
    element.cancelChanges();
    await element.updateComplete;
    expect(element.isDirty()).toBe(false);
    expect((element.getItemByKey(2) as any).name).toBe('Item 2');
    expect(element.shadowRoot!.querySelector('[data-deleted]')).toBeNull();
  });
});

describe('WarDataView DATA-A08 undo', () => {
  it('DATA-A08-F10 undoes a delete to its index, redoes, limits and drops the redo branch', async () => {
    const element = await make({ undoRedo: true, historyLimit: 3 });
    const changes = vi.fn();
    element.addEventListener('war-history-change', changes);
    element.deleteItems([2]);
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    expect(element.canUndo).toBe(true);
    expect(
      q(element, '[part="history-undo"]')!.getAttribute('aria-label'),
    ).toBe('Undo: delete 1 item');
    expect(element.undo()).toBe(true);
    await element.updateComplete;
    expect(rows(element)).toBe(6);
    expect((element.data as any[])[2].id).toBe(2);
    expect(element.canRedo).toBe(true);
    expect(element.redo()).toBe(true);
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    element.undo();
    element.deleteItems([0]);
    expect(element.canRedo).toBe(false);
    for (const id of [1, 3, 4]) element.deleteItems([id]);
    let n = 0;
    while (element.undo()) n++;
    expect(n).toBe(3);
    expect(changes).toHaveBeenCalled();
    element.clearHistory();
    expect(element.canUndo).toBe(false);
  });
  it('DATA-A08-F10 Ctrl+Z works outside editors and undoes edits with conflict detection', async () => {
    const element = await make({ undoRedo: true });
    element
      .shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[1]!
      .click();
    await element.updateComplete;
    const field = q(element, '[part="editor-input"]') as HTMLInputElement;
    field.value = 'Zed';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await element.updateComplete;
    expect((element.getItemByKey(1) as any).name).toBe('Zed');
    q(element, '[role="row"]')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'z',
        ctrlKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await element.updateComplete;
    expect((element.getItemByKey(1) as any).name).toBe('Item 1');
    element.redo();
    void element.updateItems({ id: 1, name: 'External' }, true);
    const conflict = vi.fn();
    element.addEventListener('war-history-conflict', conflict);
    expect(element.undo()).toBe(false);
    expect(conflict).toHaveBeenCalled();
  });
});

describe('WarDataView DATA-A08 remote CRUD', () => {
  const remote = async (
    update: (item: any) => Promise<any>,
    insert?: (item: any) => Promise<any>,
  ): Promise<WarDataView> => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
    const element = document.createElement(
      'war-data-view',
    ) as unknown as WarDataView;
    element.keyField = 'id';
    element.optimistic = true;
    element.dataProvider = {
      load: async () => ({
        items: [0, 1, 2].map((id) => ({ id, name: `Item ${id}` })),
      }),
      update,
      insert,
    };
    element.editing = { editableFields: ['name'] };
    document.body.append(element);
    // The first load also imports the provider code: wait for its rows, not for a delay.
    await vi.waitFor(() => expect(element.getItemByKey(2)).toBeDefined());
    await element.updateComplete;
    return element;
  };
  it('DATA-A08-F11 rolls back exactly, marks the error and retries', async () => {
    let fail = true;
    const update = vi.fn(async (item: any) => {
      if (fail) throw Object.assign(new Error('nope'), { status: 500 });
      return item;
    });
    const element = await remote(update);
    const errors = vi.fn();
    element.addEventListener('war-save-error', errors);
    const pending = element.updateItems(
      { id: 1, name: 'New' },
      true,
    ) as Promise<void>;
    await element.updateComplete;
    expect(element.itemState(1)).toBe('pending');
    expect(q(element, '[data-key="1"]')!.getAttribute('aria-busy')).toBe(
      'true',
    );
    await pending;
    await element.updateComplete;
    expect(errors).toHaveBeenCalled();
    expect(element.itemState(1)).toBe('error');
    expect((element.getItemByKey(1) as any).name).toBe('Item 1');
    expect(q(element, '[part="retry"]')).not.toBeNull();
    fail = false;
    expect(element.retrySave(1)).toBe(true);
    await new Promise((r) => setTimeout(r, 10));
    expect(element.itemState(1)).toBe('idle');
    expect((element.getItemByKey(1) as any).name).toBe('New');
  });
  it('DATA-A08-F11 serializes saves to one item and swaps temporary ids', async () => {
    const order: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const update = vi.fn(async (item: any) => {
      order.push(`start ${item.name}`);
      if (item.name === 'A') await gate;
      order.push(`end ${item.name}`);
      return item;
    });
    const insert = vi.fn(async (item: any) => ({ ...item, id: 77 }));
    const element = await remote(update, insert);
    const a = element.updateItems({ id: 0, name: 'A' }, true);
    const b = element.updateItems({ id: 0, name: 'B' }, true);
    await new Promise((r) => setTimeout(r, 5));
    expect(order).toEqual(['start A']);
    release();
    await Promise.all([a, b]);
    expect(order).toEqual(['start A', 'end A', 'start B', 'end B']);
    const key = element.addItem()!;
    await element.updateComplete;
    const field = q(element, '[part="editor-input"]') as HTMLInputElement;
    field.value = 'Made';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await new Promise((r) => setTimeout(r, 10));
    expect(insert).toHaveBeenCalledTimes(1);
    expect(element.getItemByKey(key)).toBeUndefined();
    expect((element.getItemByKey(77) as any).name).toBe('Made');
  });
});

describe('WarDataView DATA-A08 reorder', () => {
  const setup = async (options = {}): Promise<WarDataView> => {
    const element = await make({});
    (element as any).reorderable = true;
    (element as any).reorderOptions = options;
    await element.updateComplete;
    (element.shadowRoot as any).elementsFromPoint = (x: number) =>
      [
        ...element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]'),
      ].filter((_, i) => i === Math.floor(x));
    for (const r of element.shadowRoot!.querySelectorAll('[role="row"]'))
      (r as any).getBoundingClientRect = () => ({
        top: 0,
        left: 0,
        width: 10,
        height: 10,
      });
    return element;
  };
  const ptr = (
    target: EventTarget,
    type: string,
    x = 0,
    y = 0,
    init: object = {},
  ): void => {
    const event = new MouseEvent(type, {
      bubbles: true,
      composed: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      ...init,
    });
    Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
    target.dispatchEvent(event);
  };
  it('DATA-A08-F12 starts past the threshold, moves by source index and honours cancel', async () => {
    const element = await setup({});
    const moved = vi.fn();
    element.addEventListener('war-item-reorder', (e) =>
      moved((e as CustomEvent).detail),
    );
    const handle = q(element, '[data-key="0"] [part="drag-handle"]')!;
    expect(handle.getAttribute('aria-label')).toBe('Reorder Item 0');
    ptr(handle, 'pointerdown', 0, 0);
    ptr(handle, 'pointermove', 0, 2);
    expect(q(element, '[data-dragging]')).toBeNull();
    ptr(handle, 'pointermove', 3, 20);
    expect(q(element, '[data-dragging]')).not.toBeNull();
    ptr(handle, 'pointerup', 3, 20);
    expect(moved).toHaveBeenCalledWith(
      expect.objectContaining({ key: 0, fromIndex: 0, toIndex: 3 }),
    );
    expect((element.data as any[])[3].id).toBe(0);
    element.addEventListener('war-before-item-drop', (e) => e.preventDefault());
    await element.updateComplete;
    const second = q(element, '[data-key="1"] [part="drag-handle"]')!;
    ptr(second, 'pointerdown', 0, 0);
    ptr(second, 'pointermove', 4, 20);
    ptr(second, 'pointerup', 4, 20);
    expect(moved).toHaveBeenCalledTimes(1);
  });
  it('DATA-A08-F12 is disabled while sorted and supports whole-item drag', async () => {
    const element = await setup({ dragHandle: 'item' });
    expect(q(element, '[part="drag-handle"]')).toBeNull();
    const row = q(element, '[data-key="2"]')!;
    ptr(row, 'pointerdown', 2, 30);
    ptr(row, 'pointermove', 0, 0);
    ptr(row, 'pointerup', 0, 0);
    expect((element.data as any[])[0].id).toBe(2);
    expect(element.moveItem(2, 5)).toBe(true);
    const sorted = await setup({});
    (sorted as any).sortDescriptors = [{ field: 'name', direction: 'asc' }];
    await sorted.updateComplete;
    expect(q(sorted, '[part="drag-handle"]')!.hasAttribute('disabled')).toBe(
      true,
    );
  });
});

describe('WarDataView DATA-A08 drop indicators', () => {
  it('DATA-A08-F13 hit-tests before, after and inside with matching drops', async () => {
    const element = await make({});
    (element as any).reorderable = true;
    (element as any).reorderOptions = {
      dragHandle: 'item',
      dropPositions: (item: any) =>
        item.id === 3 ? ['before', 'after', 'inside'] : ['before', 'after'],
      dropZoneThreshold: 25,
    };
    await element.updateComplete;
    const rowsEl = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]'),
    ];
    let at = 3;
    (element.shadowRoot as any).elementsFromPoint = () => [rowsEl[at]];
    for (const r of rowsEl)
      (r as any).getBoundingClientRect = () => ({
        top: 0,
        left: 0,
        width: 100,
        height: 100,
      });
    const over: any[] = [];
    element.addEventListener('war-drag-over', (e) =>
      over.push((e as CustomEvent).detail),
    );
    const inside = vi.fn();
    element.addEventListener('war-item-drop-inside', inside);
    const fire = (type: string, y: number): void => {
      const event = new MouseEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        clientY: y,
      });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
      rowsEl[0]!.dispatchEvent(event);
    };
    fire('pointerdown', 0);
    fire('pointermove', 10);
    expect(over.at(-1).position).toBe('before');
    expect(rowsEl[3]!.getAttribute('data-drop')).toBe('before');
    fire('pointermove', 50);
    expect(over.at(-1).position).toBe('inside');
    expect(
      q(element, '[part="drop-indicator"]')!.getAttribute('aria-hidden'),
    ).toBe('true');
    at = 4;
    fire('pointermove', 50);
    expect(over.at(-1)).toMatchObject({ position: 'after', allowed: true });
    at = 3;
    fire('pointermove', 50);
    fire('pointerup', 50);
    expect(inside).toHaveBeenCalledTimes(1);
    expect((element.data as any[])[0].id).toBe(0);
  });
  it('DATA-A08-F13 rejects invalid positions and uses a vertical line in grids', async () => {
    const element = await make({});
    (element as any).reorderable = true;
    (element as any).layout = 'grid';
    (element as any).reorderOptions = {
      dragHandle: 'item',
      dropPositions: ['after'],
    };
    await element.updateComplete;
    const rowsEl = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]'),
    ];
    (element.shadowRoot as any).elementsFromPoint = () => [rowsEl[2]];
    for (const r of rowsEl)
      (r as any).getBoundingClientRect = () => ({
        top: 0,
        left: 0,
        width: 100,
        height: 100,
      });
    const send = (type: string, x: number): void => {
      const event = new MouseEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        clientX: x,
        clientY: 0,
      });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
      rowsEl[0]!.dispatchEvent(event);
    };
    send('pointerdown', 0);
    send('pointermove', 10);
    const indicator = q(element, '[part="drop-indicator"]')!;
    expect(indicator.getAttribute('data-state')).toBe('not-allowed');
    expect(indicator.getAttribute('data-orientation')).toBe('vertical');
    send('pointerup', 10);
    expect((element.data as any[])[0].id).toBe(0);
    expect(q(element, '[part="drop-indicator"]')).toBeNull();
  });
});

describe('WarDataView DATA-A08 keyboard reorder', () => {
  const kb = (element: WarDataView, id: number, init: KeyboardEventInit) =>
    element.shadowRoot!.querySelector(`[data-key="${id}"]`)!.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        composed: true,
        ...init,
      }),
    );
  const setup = async (options = {}): Promise<WarDataView> => {
    const element = await make({});
    (element as any).reorderable = true;
    (element as any).reorderOptions = options;
    await element.updateComplete;
    return element;
  };
  it('DATA-A08-F14 picks up, moves, drops once and cancels back to the origin', async () => {
    const element = await setup({});
    const moved = vi.fn();
    element.addEventListener('war-item-reorder', (e) =>
      moved((e as CustomEvent).detail),
    );
    kb(element, 1, { key: ' ' });
    await element.updateComplete;
    expect(q(element, '[data-key="1"]')!.getAttribute('aria-grabbed')).toBe(
      'true',
    );
    expect(q(element, '[part="reorder-live"]')!.textContent).toContain(
      'picked up',
    );
    kb(element, 1, { key: 'ArrowDown' });
    kb(element, 1, { key: 'ArrowDown' });
    await element.updateComplete;
    expect(q(element, '[part="reorder-live"]')!.textContent).toBe(
      'Position 4 of 6',
    );
    kb(element, 1, { key: ' ' });
    expect(moved).toHaveBeenCalledTimes(1);
    expect(moved.mock.calls[0]![0]).toMatchObject({
      key: 1,
      fromIndex: 1,
      toIndex: 3,
    });
    await element.updateComplete;
    expect(q(element, '[data-key="1"]')!.hasAttribute('aria-grabbed')).toBe(
      false,
    );
    kb(element, 1, { key: ' ' });
    kb(element, 1, { key: 'ArrowUp' });
    kb(element, 1, { key: 'Escape' });
    await element.updateComplete;
    expect((element.data as any[])[3].id).toBe(1);
    expect(moved).toHaveBeenCalledTimes(1);
    expect(q(element, '[part="reorder-live"]')!.textContent).toContain(
      'cancelled',
    );
  });
  it('DATA-A08-F14 Ctrl+Arrow moves one step, stops at the ends and supports custom text', async () => {
    const element = await setup({
      reorderAnnouncements: { move: (c: any) => `at ${c.position}` },
    });
    const moved = vi.fn();
    element.addEventListener('war-item-reorder', moved);
    kb(element, 0, { key: 'ArrowUp', ctrlKey: true });
    expect(moved).not.toHaveBeenCalled();
    expect(q(element, '[part="reorder-live"]')!.textContent).toBe(
      'Already at the start',
    );
    kb(element, 0, { key: 'ArrowDown', ctrlKey: true });
    expect(moved).toHaveBeenCalledTimes(1);
    expect((element.data as any[])[1].id).toBe(0);
    kb(element, 2, { key: ' ' });
    kb(element, 2, { key: 'ArrowDown' });
    expect(q(element, '[part="reorder-live"]')!.textContent).toBe('at 4');
    const none = await setup({ keyScheme: 'ctrl-arrows' });
    kb(none, 0, { key: ' ' });
    expect(none.shadowRoot!.querySelector('[aria-grabbed]')).toBeNull();
  });
});

describe('WarDataView DATA-A08 auto-scroll', () => {
  it('DATA-A08-F15 scrolls faster nearer the edge, stops at boundaries and caps for reduced motion', async () => {
    const { speedFor, autoScrollStep } = await import('./reorderscroll.js');
    expect(speedFor(40, 40, 20, false)).toBe(0);
    expect(speedFor(0, 40, 20, false)).toBe(20);
    expect(speedFor(10, 40, 20, false)).toBeGreaterThan(
      speedFor(30, 40, 20, false),
    );
    expect(speedFor(0, 40, 20, true)).toBe(5);
    const element = await make({});
    (element as any).reorderable = true;
    (element as any).reorderOptions = { dragHandle: 'item' };
    (element as any).layout = 'grid';
    await element.updateComplete;
    Object.defineProperty(element, 'scrollHeight', { value: 500 });
    Object.defineProperty(element, 'clientHeight', { value: 100 });
    Object.defineProperty(element, 'scrollWidth', { value: 300 });
    Object.defineProperty(element, 'clientWidth', { value: 100 });
    element.style.setProperty('overflow-y', 'auto');
    element.style.setProperty('overflow-x', 'auto');
    element.getBoundingClientRect = () =>
      ({ top: 0, left: 0, right: 100, bottom: 100 }) as DOMRect;
    const rowsEl = element.shadowRoot!.querySelectorAll('[role="row"]');
    (element.shadowRoot as any).elementsFromPoint = () => [rowsEl[0]];
    const down = (x: number, y: number, type: string): void => {
      const event = new MouseEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        clientX: x,
        clientY: y,
      });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
      rowsEl[0]!.dispatchEvent(event);
    };
    down(50, 50, 'pointerdown');
    down(98, 98, 'pointermove');
    expect(autoScrollStep(element as never)).toBe(true);
    expect(element.scrollTop).toBeGreaterThan(0);
    expect(element.scrollLeft).toBeGreaterThan(0);
    element.scrollTop = 400;
    element.scrollLeft = 200;
    expect(autoScrollStep(element as never)).toBe(false);
    expect(element.scrollTop).toBe(400);
    down(98, 98, 'pointerup');
    expect(autoScrollStep(element as never)).toBe(false);
  });
});

describe('WarDataView DATA-A08 multi drag', () => {
  it('DATA-A08-F16 moves the selection contiguously, keeps it selected and never drops inside the range', async () => {
    const element = await make({}, 10);
    (element as any).selectionMode = 'multiple';
    (element as any).reorderable = true;
    (element as any).reorderOptions = { dragHandle: 'item' };
    (element as any).selectedKeys = [1, 5, 3];
    await element.updateComplete;
    const rowsEl = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]'),
    ];
    let at = 8;
    (element.shadowRoot as any).elementsFromPoint = () => [rowsEl[at]];
    for (const r of rowsEl)
      (r as any).getBoundingClientRect = () => ({
        top: 0,
        left: 0,
        width: 100,
        height: 100,
      });
    const moved = vi.fn();
    element.addEventListener('war-item-reorder', (e) =>
      moved((e as CustomEvent).detail),
    );
    const send = (type: string, y: number, target = rowsEl[1]!): void => {
      const event = new MouseEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        clientY: y,
      });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
      target.dispatchEvent(event);
    };
    send('pointerdown', 0);
    send('pointermove', 90);
    const preview = q(element, '[part="drag-preview"]')!;
    expect(preview.getAttribute('data-count')).toBe('3');
    expect(preview.getAttribute('aria-hidden')).toBe('true');
    expect(q(element, '[part="drag-badge"]')!.textContent).toBe('3');
    at = 3;
    send('pointermove', 50);
    expect(
      q(element, '[part="drop-indicator"]')!.getAttribute('data-state'),
    ).toBe('not-allowed');
    at = 8;
    send('pointermove', 90);
    send('pointerup', 90);
    expect(moved).toHaveBeenCalledTimes(1);
    expect(moved.mock.calls[0]![0].keys).toEqual([1, 3, 5]);
    expect((element.data as any[]).map((r) => r.id)).toEqual([
      0, 2, 4, 6, 7, 8, 1, 3, 5, 9,
    ]);
    expect(element.selectedKeys).toEqual([1, 5, 3]);
    expect(q(element, '[part="drag-preview"]')).toBeNull();
  });
  it('DATA-A08-F16 keyboard pickup of a selected item moves the whole selection', async () => {
    const element = await make({}, 8);
    (element as any).selectionMode = 'multiple';
    (element as any).reorderable = true;
    (element as any).reorderOptions = {};
    (element as any).selectedKeys = [2, 3];
    await element.updateComplete;
    const kb = (key: string): void => {
      q(element, '[data-key="2"]')!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      );
    };
    const moved = vi.fn();
    element.addEventListener('war-item-reorder', (e) =>
      moved((e as CustomEvent).detail),
    );
    kb(' ');
    expect(q(element, '[part="reorder-live"]')!.textContent).toContain(
      '2 items picked up',
    );
    kb('ArrowDown');
    kb('ArrowDown');
    kb(' ');
    expect((element.data as any[]).map((r) => r.id)).toEqual([
      0, 1, 4, 5, 2, 3, 6, 7,
    ]);
    expect(moved).toHaveBeenCalledTimes(1);
    expect(moved.mock.calls[0]![0].items).toHaveLength(2);
    expect(element.canUndo).toBe(false);
  });
});

describe('WarDataView DATA-A08 drag rules', () => {
  const build = async (options: object): Promise<WarDataView> => {
    const element = await make({});
    (element as any).reorderable = true;
    (element as any).reorderOptions = { dragHandle: 'item', ...options };
    await element.updateComplete;
    return element;
  };
  const stub = (element: WarDataView, at: () => number) => {
    const rowsEl = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]'),
    ];
    (element.shadowRoot as any).elementsFromPoint = () => [rowsEl[at()]];
    for (const r of rowsEl)
      (r as any).getBoundingClientRect = () => ({
        top: 0,
        left: 0,
        width: 100,
        height: 100,
      });
    return (type: string, y: number, from = 4): void => {
      const event = new MouseEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        clientY: y,
      });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
      rowsEl[from]!.dispatchEvent(event);
    };
  };
  it('DATA-A08-F17 locked items do not lift and rejected drops change nothing', async () => {
    const rule = vi.fn(({ target, position }: any) =>
      target.id < 2 && position === 'before'
        ? { allowed: false, reason: 'pinned' }
        : true,
    );
    const element = await build({
      canDrag: (item: any) => item.id !== 5,
      canDrop: rule,
    });
    const at = 0;
    const send = stub(element, () => at);
    const moved = vi.fn();
    const cancelled = vi.fn();
    element.addEventListener('war-item-reorder', moved);
    element.addEventListener('war-drag-cancel', cancelled);
    send('pointerdown', 0, 5);
    send('pointermove', 90, 5);
    expect(q(element, '[data-dragging]')).toBeNull();
    send('pointerup', 90, 5);
    send('pointerdown', 0);
    send('pointermove', 10);
    const indicator = q(element, '[part="drop-indicator"]')!;
    expect(indicator.getAttribute('data-state')).toBe('not-allowed');
    expect(indicator.getAttribute('title')).toBe('pinned');
    const calls = rule.mock.calls.length;
    send('pointermove', 12);
    send('pointermove', 14);
    expect(rule.mock.calls.length).toBe(calls);
    send('pointerup', 10);
    expect(moved).not.toHaveBeenCalled();
    expect((element.data as any[])[4].id).toBe(4);
    expect(element.canUndo).toBe(false);
    send('pointerdown', 0);
    send('pointermove', 10);
    q(element, '[data-key="4"]')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      }),
    );
    expect(cancelled).toHaveBeenCalledTimes(1);
  });
  it('DATA-A08-F17 survives throwing rules and keyboard skips invalid positions with a reason', async () => {
    const throwing = await build({
      canDrop: () => {
        throw new Error('boom');
      },
    });
    const send = stub(throwing, () => 0);
    send('pointerdown', 0);
    send('pointermove', 10);
    expect(
      q(throwing, '[part="drop-indicator"]')!.getAttribute('data-state'),
    ).toBe('not-allowed');
    send('pointerup', 10);
    expect((throwing.data as any[])[0].id).toBe(0);
    const element = await build({
      canDrop: ({ target }: any) =>
        target.id === 2 ? { allowed: false, reason: 'item two is full' } : true,
      canDrag: (item: any) => item.id !== 5,
    });
    const kb = (id: number, key: string): void => {
      q(element, `[data-key="${id}"]`)!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      );
    };
    kb(1, ' ');
    kb(1, 'ArrowDown');
    expect((element.data as any[]).map((r) => r.id).slice(0, 4)).toEqual([
      0, 2, 3, 1,
    ]);
    kb(1, ' ');
    kb(5, ' ');
    expect(q(element, '[part="reorder-live"]')!.textContent).toBe(
      'This item cannot be moved',
    );
  });
});

describe('WarDataView DATA-A08 transfer between views', () => {
  const pair = async (
    secondOptions: object = {},
    firstOptions: object = {},
  ): Promise<[WarDataView, WarDataView]> => {
    const a = await make({}, 4);
    const b = await make({}, 0);
    for (const [view, group, extra] of [
      [a, 'music', { viewName: 'Library', ...firstOptions }],
      [b, 'music', { viewName: 'Playlist', ...secondOptions }],
    ] as const) {
      (view as any).reorderable = true;
      (view as any).reorderOptions = {
        dragHandle: 'item',
        dragGroup: group,
        ...extra,
      };
      await view.updateComplete;
    }
    return [a, b];
  };
  const drag = (
    a: WarDataView,
    b: WarDataView | null,
    init: MouseEventInit = {},
    id = 1,
  ): void => {
    const from = a.shadowRoot!.querySelector(`[data-key="${id}"]`)!;
    (document as any).elementsFromPoint = () => (b ? [b] : [a]);
    for (const [type, x] of [
      ['pointerdown', 0],
      ['pointermove', 50],
      ['pointerup', 50],
    ] as const) {
      const event = new MouseEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        clientX: x,
        ...init,
      });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
      (type === 'pointerdown' ? from : window).dispatchEvent(event);
    }
  };
  it('DATA-A08-F18 moves and copies with paired events and one undo step', async () => {
    const [a, b] = await pair();
    const removed = vi.fn();
    const received = vi.fn();
    a.addEventListener('war-item-remove', (e) =>
      removed((e as CustomEvent).detail),
    );
    b.addEventListener('war-item-receive', (e) =>
      received((e as CustomEvent).detail),
    );
    drag(a, b);
    expect((a.data as any[]).map((r) => r.id)).toEqual([0, 2, 3]);
    expect((b.data as any[]).map((r) => r.id)).toEqual([1]);
    expect(removed.mock.calls[0]![0].transferId).toBe(
      received.mock.calls[0]![0].transferId,
    );
    expect((b as unknown as { announcement?: string }).announcement).toBe(
      'Moved to Playlist, position 1',
    );
    await a.updateComplete;
    drag(a, b, { ctrlKey: true }, 2);
    expect((a.data as any[]).map((r) => r.id)).toEqual([0, 2, 3]);
    expect((b.data as any[]).length).toBe(2);
  });
  it('DATA-A08-F18 isolates groups, rejects duplicates, transforms and undoes in both views', async () => {
    const [a, b] = await pair({
      transformOnDrop: (item: any) => ({ ...item, name: `${item.name}!` }),
      undoRedo: true,
    });
    (b as any).editing = { editableFields: ['name'], undoRedo: true };
    (a as any).editing = { editableFields: ['name'], undoRedo: true };
    await a.updateComplete;
    await b.updateComplete;
    drag(a, b, { ctrlKey: true });
    expect((b.data as any[])[0].name).toBe('Item 1!');
    drag(a, b, { ctrlKey: true });
    expect((b.data as any[]).length).toBe(1);
    const other = await make({}, 0);
    (other as any).reorderable = true;
    (other as any).reorderOptions = { dragGroup: 'other' };
    await other.updateComplete;
    drag(a, other, { ctrlKey: true });
    expect((other.data as any[]).length).toBe(0);
    expect(a.canUndo || b.canUndo).toBe(true);
    b.undo();
    expect((b.data as any[]).length).toBe(0);
    expect((a.data as any[]).length).toBe(4);
  });
});

describe('WarDataView DATA-A08 external zones', () => {
  it('DATA-A08-F19 highlights zones, drops with payloads and reports none on cancel', async () => {
    const element = await make({ confirmDelete: false });
    const trash = document.createElement('div');
    const archive = document.createElement('div');
    document.body.append(trash, archive);
    (element as any).reorderable = true;
    (element as any).reorderOptions = {
      dragHandle: 'item',
      dragDataFormats: ['text/plain', 'application/json'],
      dragDataFor: (items: any[], format: string) =>
        format === 'text/plain' ? `custom:${items.length}` : '[]',
      externalDropTargets: [
        { id: 'trash', element: trash, deleteItems: true },
        { id: 'archive', element: () => archive },
      ],
    };
    await element.updateComplete;
    const drops: any[] = [];
    const ends: any[] = [];
    const enters = vi.fn();
    const leaves = vi.fn();
    element.addEventListener('war-external-drop', (e) =>
      drops.push((e as CustomEvent).detail),
    );
    element.addEventListener('war-drag-end', (e) =>
      ends.push((e as CustomEvent).detail),
    );
    archive.addEventListener('war-zone-dragenter', enters);
    archive.addEventListener('war-zone-dragleave', leaves);
    let over: Element[] = [];
    (document as any).elementsFromPoint = () => over;
    let row = q(element, '[data-key="1"]')!;
    const send = (type: string, x = 0): void => {
      const event = new MouseEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        clientX: x,
      });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
      (type === 'pointerdown' ? row : window).dispatchEvent(event);
    };
    send('pointerdown');
    send('pointermove', 30);
    expect(archive.getAttribute('data-war-drop')).toBe('active');
    over = [archive];
    send('pointermove', 40);
    expect(archive.getAttribute('data-war-drop')).toBe('over');
    expect(enters).toHaveBeenCalledTimes(1);
    over = [];
    send('pointermove', 50);
    expect(leaves).toHaveBeenCalledTimes(1);
    over = [archive];
    send('pointermove', 60);
    send('pointerup', 60);
    expect(drops[0]).toMatchObject({
      zone: 'archive',
      keys: [1],
      data: { 'text/plain': 'custom:1' },
    });
    expect(ends[0]).toMatchObject({ dropped: true, dropEffect: 'move' });
    expect(archive.hasAttribute('data-war-drop')).toBe(false);
    over = [trash];
    send('pointerdown');
    send('pointermove', 30);
    over = [trash];
    send('pointermove', 40);
    send('pointerup', 40);
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    await element.updateComplete;
    row = q(element, '[data-key="2"]')!;
    over = [];
    send('pointerdown');
    send('pointermove', 30);
    send('pointerup', 30);
    expect(ends.at(-1).dropEffect).toBe('none');
  });
  it('DATA-A08-F19 offers a keyboard context menu equivalent', async () => {
    const element = await make({});
    const zone = document.createElement('div');
    document.body.append(zone);
    (element as any).reorderable = true;
    (element as any).reorderOptions = {
      externalDropTargets: [{ id: 'archive', label: 'Archive', element: zone }],
    };
    await element.updateComplete;
    const dropped = vi.fn();
    element.addEventListener('war-external-drop', (e) =>
      dropped((e as CustomEvent).detail),
    );
    q(element, '[data-key="2"]')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ContextMenu',
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
    const item = q(element, '[role="menuitem"]')!;
    expect(item.textContent).toBe('Move to Archive');
    item.click();
    expect(dropped).toHaveBeenCalledWith(
      expect.objectContaining({ zone: 'archive', keys: [2] }),
    );
    expect(q(element, '[part="zone-menu"]')).toBeNull();
  });
});

describe('WarDataView DATA-A08 file drop', () => {
  const file = (name: string, type: string, size: number): File => {
    const f = new File(['x'], name, { type });
    Object.defineProperty(f, 'size', { value: size });
    return f;
  };
  const drop = (element: WarDataView, files: File[]): void => {
    const event = new Event('drop', { bubbles: true, cancelable: true });
    Object.assign(event, {
      dataTransfer: { types: ['Files'], files, items: [] },
      clientX: 0,
      clientY: 0,
    });
    element.dispatchEvent(event);
  };
  it('DATA-A08-F20 validates mixed drops, tracks created items and supports undo', async () => {
    const element = await make({
      undoRedo: true,
      fileDrop: {
        acceptFileTypes: ['image/*', '.pdf'],
        maxFileSize: 1000,
        maxFiles: 3,
        position: 'append',
      },
    });
    const rejected: any[] = [];
    element.addEventListener('war-file-drop-rejected', (e) =>
      rejected.push((e as CustomEvent).detail),
    );
    drop(element, [
      file('a.png', 'image/png', 10),
      file('b.txt', 'text/plain', 10),
      file('c.png', 'image/png', 5000),
      file('d.png', 'image/png', 0),
      file('e.pdf', '', 10),
      file('f.png', 'image/png', 10),
      file('g.png', 'image/png', 10),
    ]);
    await element.updateComplete;
    expect(rejected.map((r) => r.reason)).toEqual([
      'type',
      'size',
      'empty',
      'count',
    ]);
    expect(rows(element)).toBe(9);
    expect((element as any).announcement).toBe('3 files added, 4 rejected');
    expect(q(element, '[part="file-rejections"]')!.children).toHaveLength(4);
    expect((element as any).getChangeSet().created).toHaveLength(3);
    expect(element.canUndo).toBe(true);
    element.undo();
    await element.updateComplete;
    expect(rows(element)).toBe(6);
  });
  it('DATA-A08-F20 shows progress, offers retry and remove, and has a picker fallback', async () => {
    let fail = true;
    let report!: (n: number) => void;
    const handler = vi.fn(
      (_f: File, progress: (n: number) => void) =>
        new Promise<void>((resolve, reject) => {
          report = progress;
          if (fail) reject(new Error('boom'));
          else resolve();
        }),
    );
    const element = await make({
      fileDrop: { uploadHandler: handler, position: 'append' },
    });
    expect(q(element, '[part="file-browse"]')!.textContent.trim()).toBe(
      'Browse files',
    );
    const input = q(element, 'input[type="file"]') as HTMLInputElement;
    Object.defineProperty(input, 'files', {
      value: [file('a.png', 'image/png', 10)],
    });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 0));
    await element.updateComplete;
    expect(q(element, '[part="upload-error"]')).not.toBeNull();
    fail = false;
    q(element, '[part="upload-retry"]')!.click();
    report(40);
    await element.updateComplete;
    expect(
      q(element, '[role="progressbar"]')!.getAttribute('aria-valuenow'),
    ).toBe('40');
    await new Promise((r) => setTimeout(r, 0));
    await element.updateComplete;
    expect(q(element, '[role="progressbar"]')).toBeNull();
    expect(handler).toHaveBeenCalledTimes(2);
  });
});
