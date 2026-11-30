import { describe, expect, it, vi } from 'vitest';
import {
  MultiValueModel,
  type MultiChange,
  type MultiValueConfig,
} from './index.js';

function make<T = string>(config: MultiValueConfig<T> = {}) {
  const changes: MultiChange<T>[] = [];
  const warnings: string[] = [];
  const model = new MultiValueModel<T>({
    ...config,
    onChange: (c) => changes.push(c),
    onWarn: (w) => warnings.push(w),
  });
  return { model, changes, warnings };
}

describe('uncontrolled and controlled', () => {
  it('starts from defaultValue and updates itself', () => {
    const { model, changes } = make({ defaultValue: ['a'] });
    model.select('b');
    expect(model.values).toEqual(['a', 'b']);
    expect(changes[0]).toMatchObject({
      added: ['b'],
      removed: [],
      reason: 'select',
      previousValue: ['a'],
    });
  });

  it('controlled mode only emits; the parent decides', () => {
    const { model, changes } = make({ value: ['a'] });
    model.select('b');
    expect(model.values).toEqual(['a']);
    model.update({ value: ['a', 'b'] });
    expect(model.values).toEqual(['a', 'b']);
    expect(changes).toHaveLength(1);
  });

  it('warns once and keeps the last value when the mode switches', () => {
    const { model, warnings } = make({ value: ['a'] });
    model.update({ value: undefined });
    model.update({ value: undefined });
    expect(warnings).toHaveLength(1);
    expect(model.values).toEqual(['a']);
    expect(model.isControlled).toBe(true);
  });

  it('warns on a controlled value above the max but renders it', () => {
    const { model, warnings } = make({
      value: ['a', 'b', 'c'],
      maxSelected: 2,
    });
    expect(model.values).toHaveLength(3);
    expect(warnings).toHaveLength(1);
  });
});

describe('value semantics', () => {
  it('keeps number and string values distinct', () => {
    const { model } = make<string | number>({ defaultValue: [1, '1'] });
    expect(model.values).toEqual([1, '1']);
  });

  it('compares objects by key or by custom function', () => {
    const byKey = make<{ id: number }>({
      valueKey: 'id',
      defaultValue: [{ id: 1 }],
    });
    expect(byKey.model.has({ id: 1 })).toBe(true);
    const custom = make<{ n: number }>({
      compareWith: (a, b) => a.n % 2 === b.n % 2,
      defaultValue: [{ n: 1 }],
    });
    expect(custom.model.has({ n: 3 })).toBe(true);
  });

  it('reports empty as [] or null and treats both as empty input', () => {
    expect(make({ defaultValue: null }).model.size).toBe(0);
    const { model, changes } = make({
      defaultValue: ['a'],
      emptyValue: 'null',
    });
    model.deselect('a');
    expect(changes[0]?.value).toBeNull();
    expect(model.output).toBeNull();
    expect(make().model.output).toEqual([]);
  });

  it('does nothing for a no-op and select is idempotent', () => {
    const { model, changes } = make({ defaultValue: ['a'] });
    expect(model.select('a')).toBe(false);
    expect(model.clear()).toBe(true);
    expect(model.clear()).toBe(false);
    expect(changes).toHaveLength(1);
  });

  it('returns frozen arrays, the same reference when unchanged, and accepts frozen input', () => {
    const input = Object.freeze(['a']);
    const { model } = make({ defaultValue: input });
    const first = model.values;
    expect(model.values).toBe(first);
    expect(Object.isFrozen(first)).toBe(true);
    model.select('b');
    expect(model.values).not.toBe(first);
  });
});

describe('limits', () => {
  it('blocks above max and reports the attempt', () => {
    const onLimitReached = vi.fn();
    const { model } = make({
      defaultValue: ['a', 'b'],
      maxSelected: 2,
      onLimitReached,
    });
    expect(model.select('c')).toBe(false);
    expect(onLimitReached).toHaveBeenCalledWith({
      kind: 'max',
      limit: 2,
      attempted: ['a', 'b', 'c'],
    });
    expect(model.atMax).toBe(true);
  });

  it('blocks removing below min', () => {
    const onLimitReached = vi.fn();
    const { model } = make({
      defaultValue: ['a', 'b'],
      minSelected: 2,
      onLimitReached,
    });
    expect(model.deselect('a')).toBe(false);
    expect(onLimitReached).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'min' }),
    );
  });
});

describe('order and duplicates', () => {
  it('sorts by option order, orphans last in their relative order', () => {
    const order = ['x', 'y', 'z'];
    const { model } = make({
      selectionOrder: 'options',
      optionOrder: (v) => (order.includes(v) ? order.indexOf(v) : undefined),
    });
    model.select('z');
    model.select('q2');
    model.select('x');
    model.select('q1');
    expect(model.values).toEqual(['x', 'z', 'q2', 'q1']);
  });

  it('reorders in insertion mode and reports from/to', () => {
    const onReorder = vi.fn();
    const { model, changes } = make({
      defaultValue: ['a', 'b', 'c'],
      onReorder,
    });
    expect(model.reorder(0, 2)).toBe(true);
    expect(model.values).toEqual(['b', 'c', 'a']);
    expect(onReorder).toHaveBeenCalledWith({ from: 0, to: 2 });
    expect(changes[0]?.reason).toBe('reorder');
  });

  it('ignores reorder in options order with a warning', () => {
    const { model, warnings } = make({
      defaultValue: ['a', 'b'],
      selectionOrder: 'options',
    });
    expect(model.reorder(0, 1)).toBe(false);
    expect(warnings).toHaveLength(1);
  });

  it('removes repeats by default and gives unique ids when allowed', () => {
    expect(make({ defaultValue: ['a', 'a', 'b'] }).model.values).toEqual([
      'a',
      'b',
    ]);
    const { model } = make({ defaultValue: ['a', 'a'], duplicates: 'allow' });
    const ids = model.instances.map((i) => i.id);
    expect(new Set(ids).size).toBe(2);
    model.deselect(ids[1] as string);
    expect(model.values).toEqual(['a']);
  });
});

describe('locked values', () => {
  it('survive deselect and clear, count toward max, and need force to remove', () => {
    const { model } = make({
      defaultValue: ['a', 'b'],
      locked: ['a'],
      maxSelected: 2,
    });
    expect(model.deselect('a')).toBe(false);
    model.clear();
    expect(model.values).toEqual(['a']);
    model.setValue(['b']);
    expect(model.values).toEqual(['a', 'b']);
    model.setValue(['b'], { force: true });
    expect(model.values).toEqual(['b']);
  });

  it('supports a predicate', () => {
    const { model } = make({
      defaultValue: ['x1', 'y'],
      locked: (v: string) => v.startsWith('x'),
    });
    model.clear();
    expect(model.values).toEqual(['x1']);
  });
});

describe('veto', () => {
  it('false cancels and an array replaces', () => {
    let mode: 'cancel' | 'replace' | 'pass' = 'cancel';
    const { model, changes } = make({
      beforeChange: (c) =>
        mode === 'cancel'
          ? false
          : mode === 'replace'
            ? [...c.value, 'extra']
            : undefined,
    });
    expect(model.select('a')).toBe(false);
    mode = 'replace';
    model.select('b');
    expect(model.values).toEqual(['b', 'extra']);
    mode = 'pass';
    model.select('c');
    expect(changes).toHaveLength(2);
  });

  it('preventDefault cancels', () => {
    const { model } = make({ beforeChange: (c) => c.preventDefault() });
    expect(model.select('a')).toBe(false);
  });
});

describe('orphans', () => {
  it('keep leaves them, drop removes with one change, each reported once', () => {
    const onUnknownValue = vi.fn();
    const keep = make({ defaultValue: ['a', 'zz'], onUnknownValue });
    expect(keep.model.resolveOrphans(['a'])).toEqual(['zz']);
    keep.model.resolveOrphans(['a']);
    expect(onUnknownValue).toHaveBeenCalledTimes(1);
    expect(keep.model.isOrphan('zz')).toBe(true);
    expect(keep.model.values).toEqual(['a', 'zz']);
    const drop = make({ defaultValue: ['a', 'zz', 'yy'], orphans: 'drop' });
    drop.model.resolveOrphans(['a']);
    expect(drop.model.values).toEqual(['a']);
    expect(drop.changes).toHaveLength(1);
    expect(drop.changes[0]?.reason).toBe('orphan');
  });

  it('remembers labels beyond the loaded options', () => {
    const { model } = make<{ id: number }>({ valueKey: 'id' });
    model.rememberLabel({ id: 4 }, 'Four');
    expect(model.labelOf({ id: 4 })).toBe('Four');
  });
});

describe('forms and reset', () => {
  it('serializes as multiple, delimited and json', () => {
    const base = { defaultValue: ['a', 'b'] };
    expect(make(base).model.formEntries('f')).toEqual([
      ['f', 'a'],
      ['f', 'b'],
    ]);
    expect(
      make({
        ...base,
        serializeMode: 'delimited',
        delimiter: '|',
      }).model.formEntries('f'),
    ).toEqual([['f', 'a|b']]);
    expect(
      make({ ...base, serializeMode: 'json' }).model.formEntries('f'),
    ).toEqual([['f', '["a","b"]']]);
    expect(make({ serializeMode: 'delimited' }).model.formEntries('f')).toEqual(
      [],
    );
  });

  it('serializes objects by key and with custom serialize/parse', () => {
    const { model } = make<{ id: number }>({
      valueKey: 'id',
      defaultValue: [{ id: 3 }],
      parse: (t) => ({ id: Number(t) }),
    });
    expect(model.formEntries('f')).toEqual([['f', '3']]);
    expect(model.parseValue(['3'])).toEqual([{ id: 3 }]);
  });

  it('parse failures leave the value alone and report', () => {
    const onParseError = vi.fn();
    const { model } = make({
      serializeMode: 'json',
      defaultValue: ['a'],
      onParseError,
    });
    expect(model.parseValue('{bad')).toBeUndefined();
    expect(onParseError).toHaveBeenCalled();
    expect(model.values).toEqual(['a']);
  });

  it('round-trips delimited text', () => {
    const { model } = make({ serializeMode: 'delimited', delimiter: ';' });
    expect(model.parseValue('a;b')).toEqual(['a', 'b']);
  });

  it('reset restores defaultValue and fires onReset', () => {
    const onReset = vi.fn();
    const { model, changes } = make({ defaultValue: ['a'], onReset });
    model.select('b');
    model.reset();
    expect(model.values).toEqual(['a']);
    expect(changes.at(-1)?.reason).toBe('reset');
    expect(onReset).toHaveBeenCalled();
  });
});
