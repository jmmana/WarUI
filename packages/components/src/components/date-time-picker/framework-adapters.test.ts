import { expect, test } from 'vitest';
import * as f from './framework-adapters.js';

test('naming and value contract', () => {
  expect(f.optionName('minDate', 'vue')).toBe('min-date');
  expect(f.apiManifest(['minDate']).minDate.angular).toBe('[minDate]');
  expect(f.normalizeValue('2024-03-15', 'date')).toEqual(
    new Date('2024-03-15T00:00:00Z'),
  );
  expect(f.parseValue(new Date('2024-03-15T00:00:00Z'))).toBe('2024-03-15');
});
test('bindings, handle, templates', () => {
  const seen: string[] = [];
  const b = f.createBindable('a', (v) => seen.push(v));
  b.value = 'b';
  expect(seen).toEqual(['b']);
  expect(f.readProp(() => 5)).toBe(5);
  const s = f.createModelSignal(1);
  s.set(2);
  expect(s()).toBe(2);
  const t = {
    open: false,
    value: 'x' as string | null,
    month: '',
    focused: false,
  };
  const h = f.createHandle(t);
  h.open();
  h.clear();
  h.navigateTo('2024-05');
  expect(t).toEqual({
    open: true,
    value: null,
    month: '2024-05',
    focused: false,
  });
  expect(
    f.renderDay(
      { iso: '2024-03-01', day: 1, selected: false, disabled: false },
      (c) => `<b>${c.day}</b>`,
    ),
  ).toBe('<b>1</b>');
  expect(f.classProp('angular')).toBe('styleClass');
});
test('forms and validators', () => {
  const p = f.createFormParticipant('d', '2024-01-01', true);
  p.set(null);
  expect(p.validity.valueMissing).toBe(true);
  p.reset();
  expect(p.formData).toEqual([['d', '2024-01-01']]);
  expect(f.warDateMin('2024-02-01')('2024-01-01')).not.toBeNull();
  expect(f.warDateDisabledDays([0])('2024-03-17')).not.toBeNull();
  expect(f.warDateMax('2024-02-01')('2024-01-01')).toBeNull();
});
test('ssr and hydration', () => {
  const a = f.renderClosedMarkup({ value: '2024-03-15', locale: 'en-US' });
  expect(a).toBe(
    f.renderClosedMarkup({ value: '2024-03-15', locale: 'en-US' }),
  );
  expect(a).toContain('Mar 15, 2024');
  expect(f.todayIn('Pacific/Auckland', Date.UTC(2024, 2, 15, 23))).toBe(
    '2024-03-16',
  );
  expect(f.todayHighlight(undefined, false, 'x')).toBeNull();
  expect(f.hydrationSnapshot('en-US', 1).weekdays[0]).toBe('Mon');
  expect(f.serializableProps({ a: 1, b: () => 1, c: new Date() })).toEqual([
    'b',
    'c',
  ]);
  expect(
    f.renderDeclarativeShadow('war-date-picker', '<p></p>', '', '2024-01-01'),
  ).toContain('shadowrootmode');
  expect(f.shouldPreload('intent', 'hover')).toBe(true);
  expect(f.shouldPreload('idle', 'hover')).toBe(false);
});
test('diagnostics, parity, scenario, registry', () => {
  expect(
    f
      .diagnose({ ssr: true, wasControlled: true, isControlled: false })
      .map((d) => d.code),
  ).toEqual(['ssr-missing-timezone', 'controlled-switch']);
  expect(f.parityMatrix({ a: { react: true, vue: false } }).gaps).toContain(
    'a:vue',
  );
  expect(
    f.runScenario({ x: (s) => s, y: (s) => s + '!' }, ['1']).mismatched,
  ).toEqual(['y']);
  const r = f.createRegistry();
  r.define('war', '1');
  expect(() => r.define('war', '2')).toThrow();
  expect(r.define('acme', '2')).toBe('acme-date-picker');
});
