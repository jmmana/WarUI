import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createNumberEditor } from './number-editor.js';

const value = (editor: ReturnType<typeof createNumberEditor>, text: string) => {
  const r = editor.parse(text);
  return r.ok ? r.value : r.code;
};

it('parses with the locale separators', () => {
  expect(value(createNumberEditor({ locale: 'de-DE' }), '1.234,5')).toBe(
    1234.5,
  );
  expect(value(createNumberEditor({ locale: 'fr-FR' }), '1 234,5')).toBe(
    1234.5,
  );
  expect(value(createNumberEditor({ locale: 'en-US' }), '1,234.5')).toBe(
    1234.5,
  );
});

it('reads the same characters differently per locale', () => {
  expect(value(createNumberEditor({ locale: 'de-DE' }), '1.234')).toBe(1234);
  expect(value(createNumberEditor({ locale: 'en-US' }), '1.234')).toBe(1.234);
});

it('accepts scientific notation and rejects other text', () => {
  expect(value(createNumberEditor({ locale: 'de-DE' }), '1,5e3')).toBe(1500);
  expect(value(createNumberEditor(), '2E-2')).toBe(0.02);
  expect(value(createNumberEditor(), 'abc')).toBe('invalid');
});

it('never commits negative zero or unsafe numbers', () => {
  const editor = createNumberEditor({ precision: 0 });
  const zero = editor.parse('-0');
  expect(zero.ok && Object.is(zero.value, 0)).toBe(true);
  const tiny = editor.parse('-0.2');
  expect(tiny.ok && Object.is(tiny.value, 0)).toBe(true);
  expect(value(editor, '9007199254740993')).toBe('unsafe');
  expect(value(editor, '1e400')).toBe('unsafe');
});

it('rejects out-of-range values unless clamping is on', () => {
  const reject = createNumberEditor({ min: 0, max: 10 });
  expect(value(reject, '-1')).toBe('min');
  expect(value(reject, '11')).toBe('max');
  expect(value(reject, '10')).toBe(10);
  const clamp = createNumberEditor({ min: 0, max: 10, clamp: true });
  expect(clamp.parse('11')).toEqual({ ok: true, value: 10, clamped: true });
  expect(value(clamp, '-5')).toBe(0);
});

it('commits null only when allowed', () => {
  expect(value(createNumberEditor(), '  ')).toBe('empty');
  expect(value(createNumberEditor({ allowNull: true }), '')).toBeNull();
});

it('rounds to the precision half away from zero', () => {
  const editor = createNumberEditor({ precision: 2 });
  expect(value(editor, '1.005')).toBe(1.01);
  expect(value(editor, '-1.005')).toBe(-1.01);
  expect(value(createNumberEditor({ precision: 0 }), '2.5')).toBe(3);
});

it('steps with arrows and Shift multiplies by 10', () => {
  const editor = createNumberEditor({
    step: 0.1,
    precision: 1,
    min: 0,
    max: 5,
  });
  const up = editor.step(0.2, 1);
  expect(up.ok && up.value).toBe(0.3);
  const big = createNumberEditor({ step: 1 });
  const shifted = big.step('5', 1, true);
  expect(shifted.ok && shifted.value).toBe(15);
  const down = editor.step(0, -1);
  expect(down.ok && down.value).toBe(0);
  const top = editor.step(5, 1);
  expect(top.ok && top.value).toBe(5);
  const empty = big.step(null, 1);
  expect(empty.ok && empty.value).toBe(1);
  expect(big.step('x', 1).ok).toBe(false);
});

it('exposes spinbutton attributes and ignores the wheel', () => {
  const editor = createNumberEditor({ min: 0, max: 100 });
  expect(editor.getAria(5)).toEqual({
    role: 'spinbutton',
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': 5,
  });
  expect(editor.getAria()).not.toHaveProperty('aria-valuenow');
  let prevented = false;
  editor.handleWheel({ preventDefault: () => (prevented = true) });
  expect(prevented).toBe(true);
});

it('formats in the locale and validates configuration', () => {
  expect(createNumberEditor({ locale: 'de-DE' }).format(1234.5)).toBe('1234,5');
  expect(createNumberEditor().format(null)).toBe('');
  expect(() => createNumberEditor({ min: 5, max: 1 })).toThrow(GridConfigError);
  expect(() => createNumberEditor({ step: 0 })).toThrow(GridConfigError);
  expect(() => createNumberEditor({ precision: 1.5 })).toThrow(GridConfigError);
  expect(() => createNumberEditor({ locale: 'not a locale!' })).toThrow(
    GridConfigError,
  );
});
