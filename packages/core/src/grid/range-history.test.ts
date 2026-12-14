import { describe, expect, it } from 'vitest';
import { createRangeHistory } from './range-history.js';

const setup = (limit = 100) => {
  const data: Record<string, unknown> = { a: 1, b: 2 };
  const seen: string[] = [];
  const history = createRangeHistory<string>({
    apply: (writes) => writes.forEach((w) => (data[w.rowId] = w.value)),
    restoreSelection: (s) => seen.push(s),
    limit,
  });
  return { data, seen, history };
};
const change = (rowId: string, oldValue: unknown, newValue: unknown) => ({
  rowId,
  columnId: 'c',
  oldValue,
  newValue,
});

describe('range history', () => {
  it('undoes a whole operation and restores the selection', () => {
    const { data, seen, history } = setup();
    history.execute(
      'Paste 2 cells',
      [change('a', 1, 10), change('b', 2, 20)],
      'A1:B1',
    );
    expect(data).toEqual({ a: 10, b: 20 });
    expect(history.getEntries()).toEqual(['Paste 2 cells']);
    expect(history.undo()).toBe('Paste 2 cells');
    expect(data).toEqual({ a: 1, b: 2 });
    expect(seen).toEqual(['A1:B1']);
    history.redo();
    expect(data).toEqual({ a: 10, b: 20 });
  });
  it('clears the redo branch on a new edit', () => {
    const { history } = setup();
    history.execute('one', [change('a', 1, 2)]);
    history.undo();
    expect(history.canRedo()).toBe(true);
    history.execute('two', [change('a', 1, 3)]);
    expect(history.canRedo()).toBe(false);
  });
  it('honours the limit, the enabled switch and clear', () => {
    const { history } = setup(2);
    for (const n of [1, 2, 3]) history.execute(`op${n}`, [change('a', 0, n)]);
    expect(history.getEntries()).toEqual(['op2', 'op3']);
    history.clear();
    expect(history.canUndo()).toBe(false);
    history.setEnabled(false);
    history.execute('off', [change('a', 0, 9)]);
    expect(history.getEntries()).toEqual([]);
  });
});
