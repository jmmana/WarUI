import { describe, expect, test, vi } from 'vitest';
import { OptionModel, ValueResolver, getPath, parsePath } from './index.js';

function model<T>(
  data: readonly T[],
  config: ConstructorParameters<typeof OptionModel<T>>[1] = {},
) {
  const warnings: string[] = [];
  return {
    m: new OptionModel<T>(data, { ...config, onWarn: (w) => warnings.push(w) }),
    warnings,
  };
}

describe('A02-F01 primitive strings', () => {
  test('each string is label and value, as plain text', () => {
    const { m } = model(['Austria', 'Belgium', '<b>x</b>']);
    expect(m.options.map((o) => [o.label, o.value])).toEqual([
      ['Austria', 'Austria'],
      ['Belgium', 'Belgium'],
      ['<b>x</b>', '<b>x</b>'],
    ]);
  });

  test('an empty array yields no options and no errors', () => {
    expect(model<string>([]).m.options).toEqual([]);
  });

  test('duplicates, empty strings and whitespace are kept as given', () => {
    const { m } = model(['a', 'a', '', ' pad ']);
    expect(m.options.map((o) => o.label)).toEqual(['a', 'a', '', ' pad ']);
  });

  test('selecting emits the exact string', () => {
    const { m } = model(['Austria', 'Belgium']);
    expect(m.committedOf(m.options[1]!)).toBe('Belgium');
  });
});

describe('A02-F02 mixed primitives', () => {
  const data = [101, 202, 202, '303', true, null, undefined, 0];

  test('numbers keep their type as value; null and undefined are skipped with one warning', () => {
    const { m, warnings } = model<unknown>(data);
    expect(m.options.map((o) => o.value)).toEqual([
      101,
      202,
      202,
      '303',
      true,
      0,
    ]);
    expect(m.options.map((o) => o.label)).toEqual([
      '101',
      '202',
      '202',
      '303',
      'true',
      '0',
    ]);
    expect(m.committedOf(m.options[5]!)).toBe(0);
    expect(warnings).toHaveLength(1);
  });

  test('dedupe keeps the first occurrence; 202 and "202" stay distinct', () => {
    const { m } = model<unknown>([202, 202, '202'], { dedupe: true });
    expect(m.options.map((o) => o.value)).toEqual([202, '202']);
    expect(m.options.map((o) => o.index)).toEqual([0, 2]);
  });

  test('option ids stay unique when duplicates are shown', () => {
    const { m } = model(['a', 'a', 'a']);
    expect(new Set(m.options.map((o) => o.id)).size).toBe(3);
  });

  test('NaN, -0, bigint are supported; symbols are rejected with a warning', () => {
    const { m, warnings } = model<unknown>([NaN, -0, 10n, Symbol('s')]);
    expect(m.options.map((o) => o.label)).toEqual(['NaN', '0', '10']);
    expect(Object.is(m.options[1]?.value, -0)).toBe(true);
    expect(warnings).toHaveLength(1);
  });

  test('itemToString overrides the label', () => {
    const { m } = model([1, 2], { itemToString: (n) => `#${n}` });
    expect(m.options.map((o) => o.label)).toEqual(['#1', '#2']);
  });
});

describe('A02-F03 object items', () => {
  const users = [
    { id: 1, fullName: 'Ada Lovelace', email: 'ada@x.io' },
    { id: 2, fullName: 'Alan Turing', email: 'alan@x.io' },
  ];

  test('textField and valueField map label and committed value', () => {
    const { m } = model(users, { textField: 'fullName', valueField: 'id' });
    expect(m.options[0]?.label).toBe('Ada Lovelace');
    expect(m.committedOf(m.options[0]!)).toBe(1);
  });

  test('selectedItem returns the original reference', () => {
    const { m } = model(users, { textField: 'fullName', valueField: 'id' });
    expect(m.selectedItem(2)).toBe(users[1]);
  });

  test('switching textField at runtime re-labels the options', () => {
    const { m } = model(users, { textField: 'fullName', valueField: 'id' });
    m.update(undefined, { textField: 'email' });
    expect(m.options.map((o) => o.label)).toEqual(['ada@x.io', 'alan@x.io']);
  });

  test('a missing text property gives an empty label with one warning', () => {
    const { m, warnings } = model(users, { textField: 'nope' });
    expect(m.options.map((o) => o.label)).toEqual(['', '']);
    expect(warnings).toHaveLength(1);
    const objects = model(users);
    expect(objects.m.options[0]?.label).toBe('');
    expect(objects.warnings).toHaveLength(1);
  });

  test('duplicate values warn once; undefined values are kept', () => {
    const { warnings } = model(
      [{ k: 1, t: 'a' }, { k: 1, t: 'b' }, { t: 'c' }],
      { textField: 't', valueField: 'k' },
    );
    expect(warnings).toHaveLength(1);
  });
});

describe('A02-F04 accessors and paths', () => {
  const data = [
    { profile: { name: 'Ada' }, 'a.b': 'dotted' },
    { profile: null },
  ];

  test('dot paths resolve nested properties and tolerate missing intermediates', () => {
    expect(getPath(data[0], 'profile.name')).toBe('Ada');
    expect(getPath(data[1], 'profile.name')).toBeUndefined();
    expect(getPath(undefined, 'a.b')).toBeUndefined();
    expect(getPath('str', 'length.x')).toBeUndefined();
  });

  test('escape rules: \\. is a literal dot and \\\\ a backslash', () => {
    expect(parsePath('a.b')).toEqual(['a', 'b']);
    expect(parsePath('a\\.b')).toEqual(['a.b']);
    expect(parsePath('a\\\\.b')).toEqual(['a\\', 'b']);
    expect(getPath(data[0], 'a\\.b')).toBe('dotted');
  });

  test('accessors receive the item and its source index', () => {
    const calls: [unknown, number][] = [];
    model(['x', 'y'], {
      textAccessor: (item, index) => {
        calls.push([item, index]);
        return `${index}:${String(item)}`;
      },
    });
    expect(calls).toEqual([
      ['x', 0],
      ['y', 1],
    ]);
  });

  test('accessors are memoized per item reference across updates', () => {
    const textAccessor = vi.fn((u: { n: string }) => u.n);
    const items = [{ n: 'a' }, { n: 'b' }];
    const { m } = model(items, { textAccessor });
    m.update([...items]);
    m.update(items, { dedupe: false });
    expect(textAccessor).toHaveBeenCalledTimes(2);
    m.update(undefined, { textAccessor: (u) => u.n.toUpperCase() });
    expect(m.options[0]?.label).toBe('A');
  });

  test('an accessor wins over a field, with a warning', () => {
    const { m, warnings } = model([{ t: 'field' }], {
      textField: 't',
      textAccessor: () => 'accessor',
    });
    expect(m.options[0]?.label).toBe('accessor');
    expect(warnings).toHaveLength(1);
  });

  test('a throwing accessor is contained', () => {
    const { m, warnings } = model([{ n: 1 }], {
      textAccessor: () => {
        throw new Error('boom');
      },
    });
    expect(m.options[0]?.label).toBe('');
    expect(warnings).toHaveLength(1);
  });
});

describe('A02-F05 disabled items', () => {
  const data = [
    { n: 'a', off: false },
    { n: 'b', off: true },
    { n: 'c', off: 0 },
    { n: 'd', off: 'yes' },
  ];
  const config = {
    textField: 'n',
    valueField: 'n',
    disabledField: 'off',
  } as const;

  test('truthiness decides disabled and disabled options are not selectable', () => {
    const { m } = model(data, config);
    expect(m.options.map((o) => o.disabled)).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(m.isSelectable(m.options[1]!)).toBe(false);
  });

  test('disabledAccessor works too', () => {
    const { m } = model(data, {
      ...config,
      disabledField: undefined,
      disabledAccessor: (d) => d.n === 'a',
    });
    expect(m.options[0]?.disabled).toBe(true);
  });

  test('navigation skips disabled options, or lands on them when not skipping', () => {
    const { m } = model(data, config);
    expect(m.nextIndex(0, 1)).toBe(2);
    expect(m.nextIndex(0, 1, { skipDisabled: false })).toBe(1);
    expect(m.nextIndex(2, -1)).toBe(0);
    expect(m.nextIndex(3, 1)).toBe(-1);
    expect(m.nextIndex(3, 1, { wrap: true })).toBe(0);
  });

  test('a selection that became disabled is kept and flagged', () => {
    const { m } = model(data, config);
    expect(m.isSelectionDisabled('b')).toBe(true);
    expect(m.isSelectionDisabled('a')).toBe(false);
    expect(m.isSelectionDisabled('zzz')).toBe(false);
  });

  test('when every item is disabled there is nothing to navigate to', () => {
    const { m } = model([{ n: 'a', off: true }], config);
    expect(m.allDisabled).toBe(true);
    expect(m.nextIndex(-1, 1)).toBe(-1);
    expect(model<string>([]).m.allDisabled).toBe(true);
  });
});

describe('A02-F06 description', () => {
  const data = [
    { n: 'Springfield', d: 'Illinois' },
    { n: 'Springfield', d: '' },
    { n: 'Salem' },
  ];
  const config = { textField: 'n', descriptionField: 'd' } as const;

  test('exposes the description as plain text, empty when absent', () => {
    const { m } = model(data, config);
    expect(m.options.map((o) => o.description)).toEqual(['Illinois', '', '']);
    expect(
      model([{ n: 'x', d: '<i>y</i>' }], config).m.options[0]?.description,
    ).toBe('<i>y</i>');
  });

  test('descriptions are excluded from search unless filterFields includes them', () => {
    const { m } = model(data, config);
    expect(m.searchTexts(m.options[0]!)).toEqual(['Springfield']);
    m.update(undefined, { filterFields: ['label', 'description'] });
    expect(m.searchTexts(m.options[0]!)).toEqual(['Springfield', 'Illinois']);
  });

  test('descriptionAccessor and the value field are supported', () => {
    const { m } = model(data, {
      textField: 'n',
      descriptionAccessor: (d) => `(${d.n})`,
      filterFields: ['value'],
    });
    expect(m.options[2]?.description).toBe('(Salem)');
    expect(m.searchTexts(m.options[2]!)).toEqual([String(m.options[2]?.value)]);
  });
});

describe('A02-F07 binding modes and identity', () => {
  const data = [
    { id: 1, name: 'A' },
    { id: 2, name: 'B' },
  ];
  const config = { textField: 'name', valueField: 'id' } as const;

  test('valuePrimitive true emits the value, false emits the item', () => {
    const primitive = model(data, config).m;
    expect(primitive.committedOf(primitive.options[0]!)).toBe(1);
    const objects = model(data, { ...config, valuePrimitive: false }).m;
    expect(objects.committedOf(objects.options[0]!)).toBe(data[0]);
  });

  test('trackBy keeps the selection across equal-id clones', () => {
    const { m } = model(data, {
      ...config,
      valuePrimitive: false,
      trackBy: 'id',
    });
    const selected = { ...data[1]! };
    m.update(data.map((d) => ({ ...d })));
    expect(m.find(selected)?.item.id).toBe(2);
    expect(m.isSelected(m.options[1]!, selected)).toBe(true);
    expect(m.isSelected(m.options[0]!, selected)).toBe(false);
  });

  test('without trackBy a clone is not the same item', () => {
    const { m } = model(data, { ...config, valuePrimitive: false });
    expect(m.find({ ...data[0]! })).toBeUndefined();
  });

  test('compareWith overrides trackBy', () => {
    const { m } = model(data, {
      ...config,
      valuePrimitive: false,
      trackBy: 'id',
      compareWith: (a, b) =>
        (a as { name: string }).name === (b as { name: string }).name,
    });
    expect(m.find({ id: 99, name: 'B' })?.item).toBe(data[1]);
  });

  test('trackBy accepts a function; a throwing comparator is contained', () => {
    const byFn = model(data, {
      ...config,
      valuePrimitive: false,
      trackBy: (d) => d.id,
    }).m;
    expect(byFn.find({ id: 1, name: '?' })?.item).toBe(data[0]);
    const { m, warnings } = model(data, {
      ...config,
      compareWith: () => {
        throw new Error('x');
      },
    });
    expect(m.find(1)).toBeUndefined();
    expect(warnings).toHaveLength(1);
  });

  test('modes can be switched at runtime', () => {
    const { m } = model(data, config);
    expect(m.committedOf(m.options[0]!)).toBe(1);
    m.update(undefined, { valuePrimitive: false });
    expect(m.committedOf(m.options[0]!)).toBe(data[0]);
  });

  test('isSelected treats null and undefined as nothing selected', () => {
    const { m } = model(data, config);
    expect(m.isSelected(m.options[0]!, null)).toBe(false);
    expect(m.isSelected(m.options[0]!, undefined)).toBe(false);
  });
});

describe('A02-F08 resolving a value that is not loaded', () => {
  const flush = () => new Promise((r) => setTimeout(r, 0));

  test('resolveValue is called once per key and the result is cached', async () => {
    const resolveValue = vi.fn(() => Promise.resolve('Ada'));
    const resolver = new ValueResolver<number>({ resolveValue });
    resolver.resolve(812);
    await flush();
    resolver.resolve(1);
    await flush();
    resolver.resolve(812);
    expect(resolver.status).toBe('resolved');
    expect(resolver.label).toBe('Ada');
    expect(resolveValue).toHaveBeenCalledTimes(2);
  });

  test('failures are not cached and can be retried', async () => {
    let fail = true;
    const resolveValue = vi.fn(() =>
      fail ? Promise.reject(new Error('x')) : Promise.resolve('ok'),
    );
    const onError = vi.fn();
    const resolver = new ValueResolver<number>({ resolveValue, onError });
    resolver.resolve(5);
    await flush();
    expect(onError).toHaveBeenCalledWith(expect.any(Error), 5);
    fail = false;
    resolver.resolve(5);
    await flush();
    expect(resolver.label).toBe('ok');
  });

  test('a superseded resolution is ignored even when it returns later', async () => {
    const resolvers = new Map<number, (v: string) => void>();
    const resolver = new ValueResolver<number>({
      resolveValue: (v) => new Promise<string>((r) => resolvers.set(v, r)),
    });
    resolver.resolve(1);
    resolver.resolve(2);
    resolvers.get(2)?.('two');
    await flush();
    resolvers.get(1)?.('one');
    await flush();
    expect(resolver.label).toBe('two');
  });

  test('cache can be disabled', async () => {
    const resolveValue = vi.fn(() => Promise.resolve('x'));
    const resolver = new ValueResolver<number>({ resolveValue, cache: false });
    resolver.resolve(1);
    await flush();
    resolver.resolve(2);
    resolver.resolve(1);
    await flush();
    expect(resolveValue).toHaveBeenCalledTimes(3);
  });

  test('busy exposes aria-busy while resolving', () => {
    const resolver = new ValueResolver<number>({
      resolveValue: () => new Promise(() => {}),
    });
    resolver.resolve(1);
    expect(resolver.busy).toBe(true);
  });
});
