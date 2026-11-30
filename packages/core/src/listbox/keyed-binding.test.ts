import { expect, test } from 'vitest';
import { KeyedBinding, ValueModel } from './index.js';

interface Country {
  code: string;
  name: string;
}
const countries: Country[] = [
  { code: 'NO', name: 'Norway' },
  { code: 'SE', name: 'Sweden' },
];
const label = (c: Country) => c.name;

test('A01-F13 maps key to label and label to key', () => {
  const binding = new KeyedBinding<Country, string>({
    options: countries,
    valueKey: 'code',
    getOptionLabel: label,
  });
  expect(binding.keyOf(countries[0]!)).toBe('NO');
  expect(binding.labelOfKey('SE')).toBe('Sweden');
  expect(binding.findKeyByLabel('Norway')).toBe('NO');
  expect(binding.findByKey('SE')).toBe(countries[1]);
});

test('A01-F13 supports a key function', () => {
  const binding = new KeyedBinding<Country, string>({
    options: countries,
    valueKey: (c) => c.code.toLowerCase(),
    getOptionLabel: label,
  });
  expect(binding.labelOfKey('no')).toBe('Norway');
});

test('A01-F13 primitive round trip through a ValueModel', () => {
  const binding = new KeyedBinding<Country, string>({
    options: countries,
    valueKey: 'code',
    getOptionLabel: label,
  });
  const emitted: unknown[] = [];
  const model = new ValueModel<string>({
    value: 'NO',
    getOptionLabel: binding.labelOfKey,
    compareWith: binding.compareWith,
    findOptionByLabel: binding.findKeyByLabel,
    onValueChange: (value) => emitted.push(value),
  });
  expect(model.inputValue).toBe('Norway');
  model.update({ value: 'SE' });
  expect(model.inputValue).toBe('Sweden');
  model.select(binding.keyOf(countries[0]!));
  expect(emitted).toEqual(['NO']);
  expect(model.isSelected('SE')).toBe(true);
});

test('A01-F13 key equality distinguishes numeric and string keys', () => {
  const binding = new KeyedBinding<{ id: number | string }, number | string>({
    options: [{ id: 1 }],
    valueKey: 'id',
    getOptionLabel: (o) => String(o.id),
  });
  expect(binding.compareWith(1, '1')).toBe(false);
  expect(binding.findByKey(1)).toBeDefined();
  expect(binding.findByKey('1')).toBeUndefined();
});

test('A01-F13 warns once about duplicate keys and keeps the first', () => {
  const warnings: string[] = [];
  const binding = new KeyedBinding<Country, string>({
    options: [...countries, { code: 'NO', name: 'Nordic' }],
    valueKey: 'code',
    getOptionLabel: label,
    onWarn: (m) => warnings.push(m),
  });
  expect(binding.labelOfKey('NO')).toBe('Norway');
  binding.update([...countries, { code: 'NO', name: 'Nordic' }]);
  expect(warnings).toHaveLength(1);
});

test('A01-F13 an unknown key falls back to its string form and update() swaps options', () => {
  const binding = new KeyedBinding<Country, string>({
    options: countries,
    valueKey: 'code',
    getOptionLabel: label,
  });
  expect(binding.labelOfKey('DK')).toBe('DK');
  binding.update([{ code: 'DK', name: 'Denmark' }]);
  expect(binding.labelOfKey('DK')).toBe('Denmark');
});
