import { expect, it, vi } from 'vitest';
import { createHistoryEngine } from './history-engine.js';

const setup = (limit?: number) => {
  const cells = new Map<string, number>();
  const history = createHistoryEngine(limit === undefined ? {} : { limit });
  history.register<{ id: string; from: number; to: number }>('cell.set', {
    undo: ({ id, from }) => {
      if (!cells.has(id)) return false;
      cells.set(id, from);
    },
    redo: ({ id, to }) => {
      if (!cells.has(id)) return false;
      cells.set(id, to);
    },
  });
  const set = (id: string, to: number) => {
    const from = cells.get(id) ?? 0;
    cells.set(id, to);
    history.record('cell.set', { id, from, to });
  };
  return { cells, history, set };
};

it('maps one batch to one entry and undoes it together', () => {
  const { cells, history, set } = setup();
  history.batch(() => {
    for (let i = 0; i < 50; i++) set(`c${i}`, 1);
  });
  expect(history.getEntries()).toEqual([{ commands: 50 }]);
  history.undo();
  expect([...cells.values()].every((v) => v === 0)).toBe(true);
  history.redo();
  expect([...cells.values()].every((v) => v === 1)).toBe(true);
});

it('clears redo after a new change and drops oldest past the limit', () => {
  const { history, set } = setup(2);
  set('a', 1);
  set('a', 2);
  set('a', 3);
  expect(history.getEntries()).toHaveLength(2);
  history.undo();
  expect(history.canRedo()).toBe(true);
  set('a', 9);
  expect(history.canRedo()).toBe(false);
});

it('limit 0 disables history', () => {
  const { history, set } = setup(0);
  set('a', 1);
  expect(history.canUndo()).toBe(false);
});

it('excludes commands without an inverse and documents them', () => {
  const { history } = setup();
  expect(history.record('mystery', {})).toBe(false);
  expect(history.getExcludedTypes()).toEqual(['mystery']);
});

it('includes query commands only when configured', () => {
  const history = createHistoryEngine({ includeQuery: false });
  history.register('sort', {
    category: 'query',
    undo: () => {},
    redo: () => {},
  });
  expect(history.record('sort', 1)).toBe(false);
  history.setIncludeQuery(true);
  expect(history.record('sort', 1)).toBe(true);
});

it('skips commands whose row was deleted and clears on source swap', () => {
  const { cells, history, set } = setup();
  set('a', 1);
  cells.delete('a');
  expect(() => history.undo()).not.toThrow();
  expect(cells.has('a')).toBe(false);
  set('b', 1);
  history.clear();
  expect(history.canUndo()).toBe(false);
});

it('handles keyboard shortcuts outside editors and announces results', () => {
  const { history, set } = setup();
  const listener = vi.fn();
  history.on(listener);
  set('a', 1);
  const key = { key: 'z', ctrlKey: true, metaKey: false, shiftKey: false };
  expect(history.handleKeydown({ ...key, inEditor: true })).toBe(false);
  expect(history.handleKeydown(key)).toBe(true);
  expect(listener).toHaveBeenLastCalledWith(
    expect.objectContaining({ announcement: 'Undid 1 change' }),
  );
  expect(history.handleKeydown({ ...key, shiftKey: true })).toBe(true);
  expect(history.canUndo()).toBe(true);
});

it('checkpoint closes an open batch', () => {
  const { history, set } = setup();
  history.batch(() => {
    set('a', 1);
    history.historyCheckpoint();
  });
  expect(history.getEntries()).toEqual([{ commands: 1 }]);
});
