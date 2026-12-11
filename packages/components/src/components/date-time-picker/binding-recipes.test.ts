import { expect, test } from 'vitest';
import {
  PickerValueAccessor,
  createReactBinding,
  fromTemporal,
  modelModifiersToValueType,
  reactFieldAdapter,
  serializeRange,
  serializeWeek,
  toTemporal,
  vueModelBinding,
} from './binding-recipes.js';
import {
  OverlayStack,
  cascadeWinner,
  conformanceReport,
  layeredCss,
  resolveAppendTo,
  unlayeredCss,
} from './overlay-layers.js';

test('temporal needs an injected implementation', () => {
  const T = { PlainDate: { from: (s: string) => ({ toString: () => s }) } };
  expect(fromTemporal(toTemporal('2024-01-02', 'PlainDate', T))).toBe(
    '2024-01-02',
  );
  expect(() => toTemporal('x', 'Instant', T)).toThrow();
});
test('react binding controlled vs uncontrolled', () => {
  const seen: string[] = [];
  const u = createReactBinding({
    defaultValue: 'a',
    onValueChange: (v: string) => seen.push(v),
  });
  u.change('b');
  expect(u.value).toBe('b');
  const c = createReactBinding({
    value: 'a',
    onValueChange: (v: string) => seen.push(v),
  });
  c.change('z');
  expect(c.value).toBe('a');
  expect(seen).toEqual(['b', 'z']);
  expect(
    reactFieldAdapter({
      name: 'n',
      value: 1,
      onChange: () => undefined,
      onBlur: () => undefined,
    }).name,
  ).toBe('n');
});
test('vue modifiers', () => {
  expect(modelModifiersToValueType({ epoch: true })).toBe('epoch');
  expect(vueModelBinding('start', { iso: true })).toEqual({
    prop: 'start',
    event: 'update:start',
    valueType: 'iso',
  });
});
test('angular accessor', () => {
  const applied: unknown[] = [];
  const a = new PickerValueAccessor<string>((v) => applied.push(v));
  let changed: unknown;
  let touched = 0;
  a.registerOnChange((v) => (changed = v));
  a.registerOnTouched(() => touched++);
  a.writeValue('x');
  a.emit('y');
  a.blur();
  a.setDisabledState(true);
  expect([applied, changed, touched, a.disabled]).toEqual([
    ['x'],
    'y',
    1,
    true,
  ]);
});
test('range and week serialization', () => {
  expect(
    serializeRange({ start: '2024-05-09', end: '2024-05-02' }, false),
  ).toEqual({ start: '2024-05-02', end: '2024-05-09' });
  expect(serializeRange({ start: '2024-05-02', end: null }, true)).toEqual({
    start: '2024-05-02',
    end: null,
  });
  expect(serializeRange({ start: '2024-05-02', end: null }, false)).toBeNull();
  expect(serializeWeek('2024-12-30')).toEqual({
    week: '2025-W01',
    start: '2024-12-30',
    end: '2025-01-05',
  });
  expect(serializeWeek('2021-01-01').week).toBe('2020-W53');
});
test('portal vs inline, overlay stack, layers, report', () => {
  expect(resolveAppendTo('inline', 'B').escapesClipping).toBe(false);
  expect(resolveAppendTo('container', 'B', 'C').target).toBe('C');
  const s = new OverlayStack();
  const inside = (n: string) => ({ contains: (x: unknown) => x === n });
  s.push({ id: 'cal', ...inside('cal') });
  s.push({ id: 'year', parent: 'cal', ...inside('year') });
  expect(s.isOutside('cal', 'year')).toBe(false);
  expect(s.escape()).toBe('year');
  expect(s.ids).toEqual(['cal']);
  expect(s.outsideClick('elsewhere')).toEqual(['cal']);
  expect(unlayeredCss(layeredCss('a{b:c}'))).toBe('a{b:c}');
  expect(
    cascadeWinner(
      [
        { source: 'lib', layer: 'war.datepicker', value: '1' },
        { source: 'app', value: '2' },
      ],
      ['war.datepicker'],
    ),
  ).toBe('app');
  expect(
    conformanceReport('1', [{ feature: 'f', expected: 'a', observed: 'a' }])
      .conformant,
  ).toBe(true);
});
