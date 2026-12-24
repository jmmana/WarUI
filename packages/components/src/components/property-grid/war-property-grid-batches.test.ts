import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  getEditor,
  getLabels,
  getRoot,
  setEditorValue,
} from './property-grid-test-utils.js';
import type {
  ChangeRecord,
  WarPropertyPatchOperation,
} from './property-grid-types.js';

setDevMode(false);

afterEach(() => {
  document.body.innerHTML = '';
});

const wait = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));

describe('PROP-A01-F16 dirty and diff', () => {
  it('tracks, exports, resets a subtree and marks clean', async () => {
    const onDirtyChange = vi.fn();
    const grid = await createGrid({
      value: { name: 'Ada', tags: ['a', 'b', 'c'], size: { w: 1, h: 2 } },
      onDirtyChange,
    });
    await grid.setProperty('size.w', 5);
    await grid.setProperty('tags', ['c', 'a', 'b']);
    await grid.updateComplete;
    expect(grid.isDirty).toBe(true);
    expect(grid.getDirtyPaths()).toContainEqual(['size', 'w']);
    const patch = grid.getDiff('jsonPatch') as WarPropertyPatchOperation[];
    expect(patch).toContainEqual({
      op: 'move',
      from: '/tags/2',
      path: '/tags/0',
    });
    expect(patch).toContainEqual({ op: 'replace', path: '/size/w', value: 5 });
    expect(grid.getDiff('mergePatch')).toEqual({
      tags: ['c', 'a', 'b'],
      size: { w: 5 },
    });
    await grid.reset('size');
    expect(grid.getDirtyPaths()).not.toContainEqual(['size', 'w']);
    grid.markClean();
    await grid.updateComplete;
    expect(grid.isDirty).toBe(false);
    expect(onDirtyChange.mock.calls).toEqual([[true], [false]]);
  });
});

describe('PROP-A01-F21 multi object', () => {
  it('writes every target and sends one event with a record each', async () => {
    const events =
      vi.fn<(event: CustomEvent<{ records: ChangeRecord[] }>) => void>();
    const grid = await createGrid({
      targets: [
        { opacity: 1, a: true },
        { opacity: 2, a: false, extra: 1 },
      ],
      mixedValueDisplay: '—',
    });
    grid.addEventListener(
      'war-value-change',
      events as unknown as EventListener,
    );
    expect(getLabels(grid)).toEqual(['Opacity', 'A']);
    expect(getEditor(grid, 'opacity').placeholder).toBe('—');
    expect(getEditor(grid, 'a').getAttribute('aria-checked')).toBe('mixed');
    await setEditorValue(grid, getEditor(grid, 'opacity'), '3');
    expect(events).toHaveBeenCalledOnce();
    expect(events.mock.calls[0]![0].detail.records).toMatchObject([
      { target: 0, prev: 1, next: 3 },
      { target: 1, prev: 2, next: 3 },
    ]);
    grid.multiMode = 'union';
    await grid.updateComplete;
    await setEditorValue(grid, getEditor(grid, 'extra'), '7');
    expect(grid.targets![0]).not.toHaveProperty('extra');
    grid.createMissing = true;
    await grid.setProperty('extra', 8, { createMissing: true });
    expect(grid.targets![0]).toHaveProperty('extra', 8);
  });
});

describe('PROP-A01-F22 transactions', () => {
  const create = async () => {
    const events =
      vi.fn<(event: CustomEvent<{ records: ChangeRecord[] }>) => void>();
    const grid = await createGrid({ value: { a: 1, b: 2 } });
    grid.addEventListener(
      'war-value-change',
      events as unknown as EventListener,
    );
    return { grid, events };
  };

  it('is one event, one batch id and one undo step', async () => {
    const { grid, events } = await create();
    const done = await grid.transaction(() => {
      void grid.setProperty('a', 10);
      void grid.transaction(() => void grid.setProperty('b', 20));
    });
    expect(done).toBe(true);
    expect(events).toHaveBeenCalledOnce();
    const { records } = events.mock.calls[0]![0].detail;
    expect(records[0]!.batchId).toBe(records[1]!.batchId);
    await wait();
    expect(document.body.textContent).toContain('2 properties updated');
    await grid.undo();
    expect(grid.value).toEqual({ a: 1, b: 2 });
  });

  it('rolls everything back when one step fails, and refuses async', async () => {
    const { grid, events } = await create();
    const done = await grid.transaction(() => {
      void grid.setProperty('a', 10);
      void grid.setProperty('b', Number.NaN);
    });
    expect(done).toBe(false);
    expect(grid.value).toEqual({ a: 1, b: 2 });
    expect(events).not.toHaveBeenCalled();
    await expect(grid.transaction(async () => {})).rejects.toThrow(
      'synchronous',
    );
  });
});

describe('PROP-A01-F23 history', () => {
  it('limits, disables, reports and announces', async () => {
    const onHistoryChange = vi.fn();
    const grid = await createGrid({
      value: { n: 0 },
      history: { limit: 2 },
      onHistoryChange,
    });
    for (const n of [1, 2, 3]) await grid.setProperty('n', n);
    await grid.updateComplete;
    expect(onHistoryChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ canUndo: true, past: 2 }),
    );
    await grid.undo();
    await grid.undo();
    expect(grid.canUndo).toBe(false);
    expect(grid.canRedo).toBe(true);
    expect(grid.value).toEqual({ n: 1 });
    await wait();
    expect(document.body.textContent).toContain('Undone: N');
    await grid.setProperty('n', 9);
    expect(grid.canRedo).toBe(false);
    const table = getRoot(grid).querySelector('[role="treegrid"]')!;
    expect(table.getAttribute('aria-keyshortcuts')).toContain('Control+Z');
    grid.history = { enabled: false };
    await grid.setProperty('n', 10);
    expect(grid.canUndo).toBe(false);
  });

  it('skips a step when the data changed outside', async () => {
    const value = { n: 0 };
    const grid = await createGrid({ value, updateStrategy: 'mutate' });
    await grid.setProperty('n', 1);
    value.n = 50;
    expect(await grid.undo()).toBe(false);
    expect(value.n).toBe(50);
  });
});
