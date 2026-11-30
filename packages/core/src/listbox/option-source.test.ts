import { describe, expect, it, vi } from 'vitest';
import {
  LazyOptions,
  mergeOptions,
  normalizeOptions,
  resolveGroups,
  toOptionArray,
  type OptionDiagnostic,
} from './index.js';

describe('toOptionArray', () => {
  it('accepts arrays, sets, generators and nullish', () => {
    expect(toOptionArray(['a'])).toEqual(['a']);
    expect(toOptionArray(new Set([1, 2]))).toEqual([1, 2]);
    function* gen() {
      yield 'x';
      yield 'y';
    }
    expect(toOptionArray(gen())).toEqual(['x', 'y']);
    expect(toOptionArray(null)).toEqual([]);
    expect(toOptionArray(undefined)).toEqual([]);
  });

  it('turns a Map into value/label entries', () => {
    expect(toOptionArray(new Map([['a', 'Alpha']]))).toEqual([
      { value: 'a', label: 'Alpha' },
    ]);
  });

  it('reports unsupported input', () => {
    const diags: OptionDiagnostic[] = [];
    expect(toOptionArray(42 as never, (d) => diags.push(d))).toEqual([]);
    expect(diags[0]?.code).toBe('unsupported-input');
  });
});

describe('normalizeOptions', () => {
  it('runs the factory and skips failures with diagnostics', () => {
    const diags: OptionDiagnostic[] = [];
    const out = normalizeOptions<number, { id: number }>([1, 2, 3], {
      factory: (n) => {
        if (n === 2) throw new Error('bad');
        return { id: n as number };
      },
      onDiagnostic: (d) => diags.push(d),
    });
    expect(out).toEqual([{ id: 1 }, { id: 3 }]);
    expect(diags).toEqual([
      { code: 'factory-error', index: 1, message: 'bad' },
    ]);
  });

  it('lets the hook adjust, drop or fail', () => {
    const diags: OptionDiagnostic[] = [];
    const out = normalizeOptions<string>(['a', 'b', 'c'], {
      normalize: (s, i) => {
        if (i === 1) return null;
        if (i === 2) throw new Error('x');
        return s.toUpperCase();
      },
      onDiagnostic: (d) => diags.push(d),
    });
    expect(out).toEqual(['A']);
    expect(diags.map((d) => d.code)).toEqual(['normalize-error']);
  });

  it('reports missing fields and duplicate values without removing items', () => {
    const diags: OptionDiagnostic[] = [];
    const out = normalizeOptions([{ n: 'a', v: 1 }, { v: 1 }, { n: 'c' }], {
      textField: 'n',
      valueField: 'v',
      detectDuplicates: true,
      onDiagnostic: (d) => diags.push(d),
    });
    expect(out).toHaveLength(3);
    expect(diags.map((d) => d.code)).toEqual([
      'missing-text',
      'duplicate-value',
      'missing-value',
    ]);
  });
});

describe('mergeOptions', () => {
  it('replaces by identity in place and appends new items', () => {
    const a = { id: 1, n: 'a' };
    const b = { id: 2, n: 'b' };
    const a2 = { id: 1, n: 'A' };
    const c = { id: 3, n: 'c' };
    const result = mergeOptions([a, b], [a2, b, c], 'id');
    expect(result.items).toEqual([a2, b, c]);
    expect(result.items[1]).toBe(b);
    expect(result.added).toEqual([c]);
    expect(result.updated).toEqual([a2]);
  });

  it('supports a key function and merges duplicates within the incoming batch', () => {
    const r = mergeOptions<{ k: string }>(
      [],
      [{ k: 'x' }, { k: 'x' }],
      (i) => i.k,
    );
    expect(r.items).toHaveLength(1);
  });
});

describe('resolveGroups', () => {
  const items = [{ g: 'b' }, { g: 'a' }, { g: 'z' }, {}];

  it('orders defined groups, then implicit ones, and drops empty ones', () => {
    const groups = resolveGroups(items, 'g', [
      { id: 'a', label: 'Alpha', order: 2 },
      { id: 'b', order: 1, meta: { icon: 'x' } },
      { id: 'unused' },
    ]);
    expect(groups.map((g) => [g.id, g.label, g.implicit, g.count])).toEqual([
      ['b', 'b', false, 1],
      ['a', 'Alpha', false, 1],
      ['z', 'z', true, 1],
    ]);
    expect(groups[0]?.meta).toEqual({ icon: 'x' });
  });

  it('keeps empty defined groups on request', () => {
    expect(
      resolveGroups(items, 'g', [{ id: 'unused' }], true).map((g) => g.id),
    ).toContain('unused');
  });
});

describe('LazyOptions', () => {
  it('loads once on first open and shares concurrent opens', async () => {
    const load = vi.fn(() => Promise.resolve(['a']));
    const lazy = new LazyOptions(load);
    expect(load).not.toHaveBeenCalled();
    lazy.open();
    lazy.open();
    expect(lazy.state).toBe('loading');
    await vi.waitFor(() => expect(lazy.state).toBe('ready'));
    lazy.open();
    expect(load).toHaveBeenCalledTimes(1);
    expect(lazy.options).toEqual(['a']);
  });

  it('reports errors and retries on the next open', async () => {
    let fail = true;
    const lazy = new LazyOptions(() =>
      fail ? Promise.reject(new Error('x')) : Promise.resolve(['ok']),
    );
    lazy.open();
    await vi.waitFor(() => expect(lazy.state).toBe('error'));
    fail = false;
    lazy.open();
    await vi.waitFor(() => expect(lazy.state).toBe('ready'));
    expect(lazy.error).toBeUndefined();
  });

  it('cancel aborts and reset forgets', () => {
    let signal: AbortSignal | undefined;
    const lazy = new LazyOptions<string>((s) => {
      signal = s;
      return new Promise(() => undefined);
    });
    lazy.open();
    lazy.cancel();
    expect(signal?.aborted).toBe(true);
    expect(lazy.state).toBe('idle');
    lazy.reset();
    expect(lazy.options).toEqual([]);
  });
});
