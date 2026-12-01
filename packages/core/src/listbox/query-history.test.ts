import { describe, expect, it, vi } from 'vitest';
import {
  QueryHistory,
  type QueryHistoryOptions,
  type StorageAdapter,
} from './index.js';

function memoryStorage(): StorageAdapter & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

function history(options: QueryHistoryOptions = {}) {
  let t = 1000;
  const h = new QueryHistory({ now: () => t, ...options });
  return {
    h,
    record: (text: string) => {
      t += 1;
      return h.record(text);
    },
  };
}

describe('QueryHistory engagement', () => {
  it('engages only when the query is empty at the first ArrowUp', () => {
    const { h, record } = history();
    record('deploy staging');
    expect(h.arrowUp('dep')).toBeUndefined();
    expect(h.recalling).toBe(false);
    expect(h.arrowUp('')).toEqual({ text: 'deploy staging' });
    expect(h.recalling).toBe(true);
  });

  it('does not engage with an empty history', () => {
    const { h } = history();
    expect(h.arrowUp('')).toBeUndefined();
    expect(h.recalling).toBe(false);
  });

  it('cycles older and newer entries and returns to an empty input', () => {
    const { h, record } = history();
    record('a');
    record('b');
    record('c');
    expect(h.arrowUp('')?.text).toBe('c');
    expect(h.arrowUp('c')?.text).toBe('b');
    expect(h.arrowUp('b')?.text).toBe('a');
    expect(h.arrowUp('a')?.text).toBe('a');
    expect(h.arrowDown('a')?.text).toBe('b');
    expect(h.arrowDown('b')?.text).toBe('c');
    expect(h.arrowDown('c')).toEqual({ text: '' });
    expect(h.recalling).toBe(false);
    expect(h.arrowDown('')).toBeUndefined();
  });

  it('exits recall when the user types', () => {
    const { h, record } = history();
    record('deploy');
    h.arrowUp('');
    h.input('deploy');
    expect(h.recalling).toBe(true);
    h.input('deploy x');
    expect(h.recalling).toBe(false);
    expect(h.arrowUp('deploy x')).toBeUndefined();
  });

  it('exits recall when the input no longer holds the recalled value', () => {
    const { h, record } = history();
    record('a');
    record('b');
    h.arrowUp('');
    expect(h.arrowDown('changed')).toBeUndefined();
    expect(h.recalling).toBe(false);
  });
});

describe('QueryHistory recording', () => {
  it('records only when an item is executed', () => {
    const { h, record } = history();
    h.input('d');
    h.input('de');
    expect(h.entries()).toEqual([]);
    expect(record('de')).toBe(true);
    expect(h.entries()).toEqual(['de']);
  });

  it('moves a duplicate to the top instead of duplicating it', () => {
    const { h, record } = history();
    record('a');
    record('b');
    record('a');
    expect(h.entries()).toEqual(['a', 'b']);
  });

  it('caps the size and evicts the oldest first', () => {
    const { h, record } = history({ historySize: 2 });
    record('a');
    record('b');
    record('c');
    expect(h.entries()).toEqual(['c', 'b']);
  });

  it('notifies on record and on clear', () => {
    const onHistoryChange = vi.fn();
    const { h, record } = history({ onHistoryChange });
    record('a');
    expect(onHistoryChange).toHaveBeenLastCalledWith(['a']);
    h.arrowUp('');
    h.clearHistory();
    expect(onHistoryChange).toHaveBeenLastCalledWith([]);
    expect(h.recalling).toBe(false);
    expect(h.entries()).toEqual([]);
  });
});

describe('QueryHistory storage', () => {
  it('persists through an opt-in storage adapter', () => {
    const storage = memoryStorage();
    const first = history({ historyStorage: storage });
    first.record('deploy staging');
    expect(storage.data.size).toBe(1);
    const second = history({ historyStorage: storage });
    expect(second.h.arrowUp('')?.text).toBe('deploy staging');
  });

  it('falls back to memory when storage fails', () => {
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new Error('private mode');
    };
    const { h, record } = history({ historyStorage: storage });
    expect(record('a')).toBe(true);
    expect(h.arrowUp('')?.text).toBe('a');
  });

  it('works with localStorage requested, whatever the environment offers', () => {
    const { h, record } = history({
      historyStorage: 'localStorage',
      namespace: 'warui-test-query-history',
    });
    record('a');
    expect(h.arrowUp('')?.text).toBe('a');
  });

  it('is off with storage none or enabled false', () => {
    for (const options of [
      { historyStorage: 'none' as const },
      { enabled: false },
    ]) {
      const { h, record } = history(options);
      expect(h.enabled).toBe(false);
      expect(record('a')).toBe(false);
      expect(h.arrowUp('')).toBeUndefined();
    }
  });
});

describe('QueryHistory prefixes', () => {
  it('reports the prefix of a recalled entry so its mode can be restored', () => {
    const { h, record } = history({ prefixes: ['>', '@', '#', ':'] });
    record('>deploy staging');
    expect(h.arrowUp('')).toEqual({
      text: '>deploy staging',
      prefix: '>',
    });
    record('plain');
    expect(h.arrowUp('')).toEqual({ text: 'plain' });
  });
});
