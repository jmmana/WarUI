import { describe, expect, it } from 'vitest';
import {
  createDatasetFingerprint,
  createMemoryHistoryStorage,
  restoreHistory,
  saveHistory,
} from './history-persistence.js';

const fp = (ids: string[], v: number | string = 1) =>
  createDatasetFingerprint({ rowIds: ids, schemaVersion: v });
const entry = (n: number) => ({
  label: `edit ${n}`,
  changes: [{ rowId: 'r1', columnId: 'a', oldValue: n, newValue: n + 1 }],
});

describe('history persistence', () => {
  it('changes the fingerprint with ids, schema version and hash', () => {
    expect(fp(['a', 'b'])).toBe(fp(['a', 'b']));
    expect(fp(['a', 'b'])).not.toBe(fp(['a', 'c']));
    expect(fp(['a', 'b'])).not.toBe(fp(['a', 'b'], 2));
    expect(
      createDatasetFingerprint({
        rowIds: ['a'],
        schemaVersion: 1,
        dataHash: 'x',
      }),
    ).not.toBe(fp(['a']));
  });
  it('restores after a reload with the same dataset', () => {
    const storage = createMemoryHistoryStorage();
    saveHistory(storage, 'h', fp(['a']), {
      undo: [entry(1), entry(2)],
      redo: [entry(3)],
    });
    expect(restoreHistory(storage, 'h', fp(['a']))).toEqual({
      status: 'restored',
      undo: [entry(1), entry(2)],
      redo: [entry(3)],
    });
  });
  it('discards on a mismatch, a missing or a broken payload', () => {
    const storage = createMemoryHistoryStorage();
    saveHistory(storage, 'h', fp(['a']), { undo: [entry(1)], redo: [] });
    expect(restoreHistory(storage, 'h', fp(['b']))).toEqual({
      status: 'discarded',
      reason: 'fingerprint-mismatch',
    });
    expect(restoreHistory(storage, 'h', fp(['a']))).toEqual({
      status: 'discarded',
      reason: 'missing',
    });
    storage.setItem('h', '{nope');
    expect(restoreHistory(storage, 'h', fp(['a']))).toEqual({
      status: 'discarded',
      reason: 'unreadable',
    });
  });
  it('keeps only the newest entries', () => {
    const storage = createMemoryHistoryStorage();
    saveHistory(
      storage,
      'h',
      'f',
      { undo: [entry(1), entry(2), entry(3)], redo: [] },
      2,
    );
    const r = restoreHistory<ReturnType<typeof entry>>(storage, 'h', 'f');
    expect(r.status === 'restored' && r.undo.map((e) => e.label)).toEqual([
      'edit 2',
      'edit 3',
    ]);
  });
});
