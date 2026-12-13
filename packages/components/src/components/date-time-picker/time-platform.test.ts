import { expect, test } from 'vitest';
import * as t from './time-platform.js';

test('F01 F09 state machine', () => {
  const seen: unknown[] = [];
  const s = t.createTimePicker({
    defaultValue: '09:00',
    step: 15,
    min: '08:00',
    max: '18:00',
    onChange: (v) => seen.push(v),
  });
  expect(s.setValue('09:07')).toBe(false);
  expect(s.setValue('07:45')).toBe(false);
  expect(s.setValue('10:15')).toBe(true);
  expect(s.getValue()).toBe('10:15');
  s.toggle();
  expect(s.isOpen()).toBe(true);
  s.dispatch({ type: 'step', delta: 1 });
  expect(s.getValue()).toBe('10:30');
  s.clear();
  expect(s.getValue()).toBeNull();
  expect(seen).toEqual(['10:15', '10:30', null]);
  s.destroy();
  expect(s.setValue('10:00')).toBe(false);
});

test('F03 F04 F05 F06 adapter contracts', () => {
  expect(t.reactValue({ value: '10:00' }, '11:00')).toBe('10:00');
  expect(t.reactValue({ defaultValue: '09:00' }, null)).toBe('09:00');
  expect(t.vueModelUpdate('01:30', { number: true })).toBe(90);
  const s = t.createTimePicker();
  const cva = t.createControlValueAccessor(s);
  const changes: unknown[] = [];
  cva.registerOnChange((v) => changes.push(v));
  cva.writeValue('10:00');
  expect(s.getValue()).toBe('10:00');
  cva.setDisabledState(true);
  expect(s.setValue('11:00')).toBe(false);
  expect(cva.validate(null, { required: true })).toEqual({ required: true });
  const u = t.createTimePicker({ defaultValue: '08:00' });
  const store = t.createBindableValue(u);
  const values: unknown[] = [];
  store.subscribe((v) => values.push(v));
  store.set('09:00');
  expect(values).toEqual(['08:00', '09:00']);
});

test('F07 F08 F10 parity, conversion, validity', () => {
  expect(t.parityRows().length).toBe(15);
  expect(t.convertTimeValue('01:30', 'minutes')).toBe(90);
  expect((t.convertTimeValue('01:30', 'date') as Date).toISOString()).toBe(
    '2024-01-01T01:30:00.000Z',
  );
  expect(t.validityOf('05:30', { min: '06:00', step: 15 })).toMatchObject({
    rangeUnderflow: true,
    valid: false,
  });
  expect(t.validityOf('06:10', { min: '06:00', step: 15 }).stepMismatch).toBe(
    true,
  );
  expect(t.validityOf(null, { required: true }).valueMissing).toBe(true);
});

test('F11 F12 F13 F14 pointer, density, wheel, native', () => {
  const p = new t.PointerTracker();
  p.down({ pointerType: 'touch', clientX: 0, clientY: 100, pointerId: 1 }, 0);
  expect(
    p.move(
      { pointerType: 'touch', clientX: 0, clientY: 140, pointerId: 1 },
      20,
    ),
  ).toBe(40);
  expect(
    p.move({ pointerType: 'touch', clientX: 0, clientY: 0, pointerId: 2 }, 30),
  ).toBe(0);
  expect(
    p.up({ pointerType: 'touch', clientX: 0, clientY: 140, pointerId: 1 }),
  ).toEqual({ pointerType: 'touch', velocity: 2 });
  expect(t.resolveDensity('auto', true)).toEqual({
    density: 'touch',
    hitSize: 44,
  });
  expect(t.resolveDensity('compact', true).hitSize).toBe(32);
  expect(
    t.settleWheel({ offset: 50, velocity: 0, itemHeight: 32, count: 24 }).index,
  ).toBe(2);
  expect(
    t.settleWheel({
      offset: 0,
      velocity: -1,
      itemHeight: 32,
      count: 24,
      loop: true,
    }).index,
  ).toBe(18);
  expect(
    t.settleWheel({ offset: 0, velocity: -1, itemHeight: 32, count: 24 }).index,
  ).toBe(0);
  expect(
    t.shouldUseNative('mobile', { mobile: true, supportsTimeInput: true }),
  ).toBe(true);
  expect(
    t.shouldUseNative('always', { mobile: false, supportsTimeInput: false }),
  ).toBe(false);
  expect(t.keyboardInset(800, 500, 0)).toBe(300);
});

test('F15 F16 F17 F18 F20 F21 SSR, portal, parts, support, exports', () => {
  const a = t.createTimeIdGenerator('x');
  const b = t.createTimeIdGenerator('x');
  expect([a(), a()]).toEqual([b(), b()]);
  expect(
    t.deterministicFormat(870, { locale: 'en-US', hourCycle: 'h12' }),
  ).toMatch(/2:30\s?PM/);
  expect(t.resolvePortal('body', 'fixed', true).mounted).toBe(false);
  expect(t.unstyledParts(true)).toEqual([]);
  expect(t.unstyledParts(false)).toContain('popup');
  const none = t.getEnvironmentSupport({});
  expect(none.fallbacks.length).toBe(3);
  expect(
    t.getEnvironmentSupport({
      PointerEvent: 1,
      customElements: 1,
      visualViewport: 1,
    }).pointerEvents,
  ).toBe(true);
  expect(t.timePackageExports['./react']?.peer).toBe('react');
  expect(t.timePackageExports['./core']?.sideEffects).toBe(false);
  const s = t.createTimePicker({ value: '09:00' });
  expect(s.getCellProps('09:00')['aria-selected']).toBe(true);
  expect(s.getSegmentProps('hour')['aria-valuenow']).toBe(9);
});
