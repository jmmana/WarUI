/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-type-assertion, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';
import {
  autoScrollDelta,
  destinationIndex,
  detectConflict,
  diffItems,
  dropSlot,
  evaluateDrop,
  exportItems,
  moveInArray,
  moveMany,
  parseExternalDrop,
  readPath,
  required,
  resolveConflict,
  transferItems,
  validateAll,
  validateSync,
  WarDataListHistory,
  writePath,
} from './editing.js';

const key = (item: { id: number }) => item.id;
const base = () => [
  { id: 1, name: 'A', v: 1 },
  { id: 2, name: 'B', v: 1 },
  { id: 3, name: 'C', v: 1 },
];

describe('editing module', () => {
  it('reads and writes nested paths immutably', () => {
    const item = { a: { b: 1 } };
    expect(readPath(item, 'a.b')).toBe(1);
    expect(readPath(item, 'x.y')).toBeUndefined();
    const next = writePath(item, 'a.b', 2);
    expect(next.a.b).toBe(2);
    expect(item.a.b).toBe(1);
  });
  it('validates synchronously and asynchronously', async () => {
    const validators = {
      name: [
        required('Name needed'),
        (v: unknown) => (String(v).length > 3 ? 'Too long' : undefined),
      ],
      code: async (v: unknown) => (v === 'taken' ? 'Taken' : undefined),
    };
    const sync = validateSync({ name: '', code: 'taken' }, validators);
    expect(sync.errors).toEqual({ name: 'Name needed' });
    expect(sync.asyncFields).toEqual(['code']);
    const all = await validateAll(
      { name: 'abcdef', code: 'taken' },
      validators,
      new AbortController().signal,
    );
    expect(all).toEqual({ name: 'Too long', code: 'Taken' });
    const controller = new AbortController();
    controller.abort();
    expect(
      await validateAll({ name: '' }, validators, controller.signal),
    ).toEqual({});
    expect(
      validateSync(
        { x: 1 },
        {
          x: () => {
            throw new Error('boom');
          },
        },
      ).errors.x,
    ).toBe('boom');
  });
  it('moves items one and many', () => {
    expect(moveInArray([1, 2, 3, 4], 0, 2)).toEqual([2, 3, 1, 4]);
    expect(moveInArray([1, 2, 3], 5, 0)).toEqual([1, 2, 3]);
    expect(moveMany([1, 2, 3, 4, 5], [0, 2], 4)).toEqual([2, 4, 1, 3, 5]);
    expect(moveMany([1, 2, 3], [], 1)).toEqual([1, 2, 3]);
    expect(destinationIndex(0, 3)).toBe(2);
    expect(destinationIndex(3, 1)).toBe(1);
  });
  it('keeps undo and redo with limit and transactions', () => {
    let value = 0;
    const history = new WarDataListHistory(2);
    const push = (to: number) => {
      const from = value;
      value = to;
      history.push({
        label: `to ${to}`,
        undo: () => (value = from),
        redo: () => (value = to),
      });
    };
    push(1);
    push(2);
    push(3);
    expect(history.size).toBe(2);
    history.undo();
    expect(value).toBe(2);
    history.redo();
    expect(value).toBe(3);
    history.begin('batch');
    push(4);
    push(5);
    history.end();
    history.undo();
    expect(value).toBe(3);
    expect(history.canRedo).toBe(true);
    push(9);
    expect(history.canRedo).toBe(false);
    history.clear();
    expect(history.canUndo).toBe(false);
  });
  it('diffs added, updated, removed and moved items', () => {
    const original = base();
    const current = [
      { id: 3, name: 'C', v: 1 },
      { id: 1, name: 'A2', v: 1 },
      { id: 4, name: 'D', v: 1 },
    ];
    const set = diffItems(original, current, key);
    expect(set.added.map((a) => a.key)).toEqual([4]);
    expect(set.removed.map((r) => r.key)).toEqual([2]);
    expect(set.updated[0]).toMatchObject({ key: 1, fields: ['name'] });
    expect(set.moved.length).toBeGreaterThan(0);
  });
  it('detects and resolves conflicts', () => {
    const local = { id: 1, name: 'mine', v: 1 };
    const server = { id: 1, name: 'theirs', v: 2 };
    expect(detectConflict(1, local, { ...server, v: 1 }, 'v')).toBeUndefined();
    const conflict = detectConflict(1, local, server, 'v')!;
    expect(conflict.serverVersion).toBe(2);
    expect(resolveConflict(conflict, 'keep-server', 'v')).toBe(server);
    expect(resolveConflict(conflict, 'keep-local', 'v')).toEqual({
      id: 1,
      name: 'mine',
      v: 2,
    });
    expect(resolveConflict(conflict, 'merge', 'v')).toEqual({
      id: 1,
      name: 'mine',
      v: 2,
    });
    expect(
      resolveConflict(conflict, { id: 1, name: 'x', v: 5 }, 'v').name,
    ).toBe('x');
  });
  it('computes drop slots, verdicts and auto-scroll', () => {
    const rects = [
      { top: 0, bottom: 10 },
      { top: 10, bottom: 20 },
    ];
    expect(dropSlot(2, rects)).toMatchObject({ index: 0, position: 'before' });
    expect(dropSlot(8, rects)).toMatchObject({ index: 1, position: 'after' });
    expect(dropSlot(99, rects)).toMatchObject({ index: 2 });
    expect(dropSlot(5, [])).toBeNull();
    expect(evaluateDrop([1], 0, { currentCount: 3, maxItems: 3 }).allowed).toBe(
      false,
    );
    expect(
      evaluateDrop([1], 0, { currentCount: 3, maxItems: 3 }, undefined, true)
        .allowed,
    ).toBe(true);
    expect(
      evaluateDrop([1], 0, { currentCount: 0, acceptGroups: ['a'] }, 'b'),
    ).toMatchObject({ reason: 'group' });
    expect(
      evaluateDrop([1], 0, { currentCount: 0, canDrop: () => 'No way' }),
    ).toMatchObject({ reason: 'rule', message: 'No way' });
    expect(autoScrollDelta(2, { top: 0, bottom: 200 }, 50, 20)).toBeLessThan(0);
    expect(
      autoScrollDelta(198, { top: 0, bottom: 200 }, 50, 20),
    ).toBeGreaterThan(0);
    expect(autoScrollDelta(100, { top: 0, bottom: 200 })).toBe(0);
  });
  it('transfers with limits, copy and transform', () => {
    const result = transferItems(
      base(),
      [{ id: 9, name: 'Z', v: 0 }],
      [1, 2],
      key,
      { maxItems: 2, at: 0, transform: (item) => ({ ...item, v: 7 }) },
    );
    expect(result.target.map(key)).toEqual([1, 9]);
    expect(result.target[0]!.v).toBe(7);
    expect(result.rejected.map(key)).toEqual([2]);
    expect(result.source.map(key)).toEqual([2, 3]);
    const copy = transferItems(base(), [], [1], key, { copy: true });
    expect(copy.source.length).toBe(3);
  });
  it('parses external payloads and exports formats', () => {
    const data = (types: string[], text: string) => ({
      types,
      getData: () => text,
    });
    expect(parseExternalDrop(data(['application/json'], '[{"a":1}]'))).toEqual([
      { a: 1 },
    ]);
    expect(parseExternalDrop(data(['text/plain'], 'x\ny'))).toEqual([
      { name: 'x' },
      { name: 'y' },
    ]);
    expect(parseExternalDrop(data(['application/json'], '{bad'))).toEqual([]);
    expect(parseExternalDrop(data([], ''), () => [{ id: 1 }])).toEqual([
      { id: 1 },
    ]);
    expect(exportItems([{ name: 'A' }, { name: 'B' }], 'text')).toBe('A\nB');
    expect(exportItems([{ name: 'A"' }], 'csv')).toBe('name\n"A"""');
    expect(JSON.parse(exportItems([{ a: 1 }], 'json'))).toEqual([{ a: 1 }]);
  });
});

describe('war-data-list editing component', () => {
  const create = (props: Record<string, unknown> = {}) => {
    const list = document.createElement(
      'war-data-list',
    ) as unknown as WarDataList;
    list.itemKey = 'id';
    list.textField = 'name';
    list.items = base();
    Object.assign(list, props);
    document.body.append(list);
    return list;
  };
  const settle = async (list: WarDataList) => {
    for (let i = 0; i < 5; i++) {
      await Promise.resolve();
      await list.updateComplete;
    }
  };
  const names = (list: WarDataList) =>
    list.items.map((item) => (item as { name: string }).name);
  afterEach(() => document.body.replaceChildren());

  it('edits inline, validates and commits or cancels', async () => {
    const list = create({
      editable: true,
      validators: { name: required('Name needed') },
    });
    await settle(list);
    const events: string[] = [];
    for (const name of [
      'itemEditStart',
      'itemEditCommit',
      'itemEditCancel',
      'itemValidationError',
    ])
      list.addEventListener(name, () => events.push(name));
    expect(list.beginEdit(1)).toBe(true);
    await settle(list);
    expect(list.isEditing(1)).toBe(true);
    const input =
      list.shadowRoot!.querySelector<HTMLInputElement>('.editor input')!;
    input.value = '';
    input.dispatchEvent(new Event('input'));
    expect(await list.commitEdit()).toBe(false);
    await settle(list);
    expect(list.shadowRoot!.querySelector('.edit-error')!.textContent).toBe(
      'Name needed',
    );
    input.value = 'Alpha';
    input.dispatchEvent(new Event('input'));
    expect(await list.commitEdit()).toBe(true);
    expect(names(list)[0]).toBe('Alpha');
    list.beginEdit(2);
    list.cancelEdit();
    expect(list.isEditing()).toBe(false);
    expect(events).toEqual([
      'itemEditStart',
      'itemValidationError',
      'itemEditCommit',
      'itemEditStart',
      'itemEditCancel',
    ]);
  });
  it('adds, deletes with confirmation, and undoes with history', async () => {
    let next = 10;
    const list = create({
      editable: true,
      historyLimit: 10,
      newItemFactory: () => ({ id: next++, name: 'New' }),
    });
    await settle(list);
    const key10 = list.addItem();
    expect(key10).toBe(10);
    expect(list.items.length).toBe(4);
    expect(await list.commitEdit()).toBe(true);
    expect(list.canUndo).toBe(true);
    list.addItem();
    list.cancelEdit();
    expect(list.items.length).toBe(4);
    const confirm = vi.fn(() => false);
    list.deleteConfirmation = confirm;
    expect(await list.deleteItems([1])).toBe(false);
    list.deleteConfirmation = () => true;
    expect(await list.deleteItems([1, 2])).toBe(true);
    expect(list.items.length).toBe(2);
    expect(list.undo()).toBe(true);
    expect(list.items.length).toBe(4);
    expect(list.redo()).toBe(true);
    expect(list.items.length).toBe(2);
    list.clearHistory();
    expect(list.canUndo).toBe(false);
  });
  it('moves items and rejects forbidden moves', async () => {
    const list = create({ historyLimit: 5 });
    await settle(list);
    const reorders: unknown[] = [];
    list.addEventListener('itemReorder', (e) =>
      reorders.push((e as CustomEvent<{ to: number }>).detail.to),
    );
    expect(list.moveItem(1, 2)).toBe(true);
    expect(names(list)).toEqual(['B', 'C', 'A']);
    expect(reorders).toEqual([2]);
    list.canDrop = () => false;
    expect(list.moveItem(2, 0)).toBe(false);
  });
  it('tracks batch changes and saves them', async () => {
    const saved = vi.fn(async () => undefined);
    const list = create({
      editable: true,
      commitMode: 'batch',
      batchSyncHandler: saved,
      newItemFactory: () => ({ id: 9, name: 'N' }),
    });
    await settle(list);
    expect(list.isDirty).toBe(false);
    list.moveItem(1, 2);
    expect(list.isDirty).toBe(true);
    expect(list.getChanges().moved.length).toBeGreaterThan(0);
    expect(await list.saveChanges()).toBe(true);
    expect(saved).toHaveBeenCalled();
    expect(list.isDirty).toBe(false);
    list.moveItem(2, 0);
    list.discardChanges();
    expect(names(list)).toEqual(['B', 'C', 'A']);
  });
  it('syncs immediately and rolls back on failure', async () => {
    const list = create({
      editable: true,
      syncHandler: async () => {
        throw new Error('offline');
      },
    });
    await settle(list);
    const events: string[] = [];
    for (const name of ['itemSyncing', 'syncError', 'rollback'])
      list.addEventListener(name, () => events.push(name));
    list.moveItem(1, 2);
    expect(names(list)).toEqual(['B', 'C', 'A']);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(names(list)).toEqual(['A', 'B', 'C']);
    expect(events).toEqual(['itemSyncing', 'rollback', 'syncError']);
  });
  it('resolves sync conflicts through the resolver', async () => {
    let calls = 0;
    const list = create({
      editable: true,
      versionField: 'v',
      conflictResolver: () => 'keep-server',
      syncHandler: async () =>
        calls++ === 0
          ? { conflict: { id: 1, name: 'server', v: 5 } }
          : undefined,
    });
    await settle(list);
    list.beginEdit(1);
    await list.commitEdit();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(names(list)[0]).toBe('server');
  });
  it('transfers between paired lists', async () => {
    const left = create({ selectionMode: 'multiple' });
    const right = create({ items: [{ id: 20, name: 'R', v: 0 }] });
    left.transferPair = right;
    await settle(left);
    left.selectKeys([1, 2]);
    expect(left.moveSelected()).toBe(2);
    expect(right.items.length).toBe(3);
    expect(left.items.length).toBe(1);
    expect(left.moveAll()).toBe(1);
  });
});
