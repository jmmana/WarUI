import { expect, it, vi } from 'vitest';
import { createCellValidation } from './cell-validation.js';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  compileRule,
  resolveRuleMessage,
  WarValidators,
  type ValidationRule,
} from './validation-rules.js';

const run = (rule: ValidationRule, value: unknown) =>
  compileRule(rule)(value, { rowId: '1', field: 'F', row: {} })?.key ?? null;

it('required treats whitespace as empty only with trim', () => {
  expect(run(WarValidators.required(), '   ')).toBeNull();
  expect(run(WarValidators.required({ trim: true }), '   ')).toBe('required');
  expect(run(WarValidators.required(), '')).toBe('required');
  expect(run(WarValidators.required(), null)).toBe('required');
  expect(run(WarValidators.required(), 0)).toBeNull();
});

it('checks boundary values of each rule', () => {
  expect(run(WarValidators.min(18), 18)).toBeNull();
  expect(run(WarValidators.min(18), 17)).toBe('min');
  expect(run(WarValidators.min(18), 'x')).toBe('min');
  expect(run(WarValidators.max(70), 70)).toBeNull();
  expect(run(WarValidators.max(70), 71)).toBe('max');
  expect(run(WarValidators.minLength(3), 'abc')).toBeNull();
  expect(run(WarValidators.minLength(3), 'ab')).toBe('minLength');
  expect(run(WarValidators.maxLength(3), 'abc')).toBeNull();
  expect(run(WarValidators.maxLength(3), 'abcd')).toBe('maxLength');
  expect(run(WarValidators.integer(), 4)).toBeNull();
  expect(run(WarValidators.integer(), '4')).toBeNull();
  expect(run(WarValidators.integer(), 4.5)).toBe('integer');
  expect(run(WarValidators.email(), 'a@b.co')).toBeNull();
  expect(run(WarValidators.email(), 'a@b')).toBe('email');
  expect(run(WarValidators.min(1), '')).toBeNull();
});

it('supports string and RegExp patterns and case-insensitive oneOf', () => {
  expect(run(WarValidators.pattern('^a+$'), 'aaa')).toBeNull();
  expect(run(WarValidators.pattern('^a+$'), 'b')).toBe('pattern');
  expect(run(WarValidators.pattern('^a+$', { flags: 'i' }), 'AA')).toBeNull();
  const global = WarValidators.pattern(/^a$/g);
  expect(run(global, 'a')).toBeNull();
  expect(run(global, 'a')).toBeNull();
  expect(run(WarValidators.oneOf(['Open', 'Closed']), 'open')).toBe('oneOf');
  expect(
    run(WarValidators.oneOf(['Open', 'Closed'], { ignoreCase: true }), 'open'),
  ).toBeNull();
  expect(() => compileRule(WarValidators.pattern('('))).toThrow(
    GridConfigError,
  );
  expect(() => compileRule(WarValidators.oneOf([]))).toThrow(GridConfigError);
  expect(() => compileRule({ rule: 'nope' } as never)).toThrow(GridConfigError);
});

it('resolves messages: column override, grid messages, locale default', () => {
  const params = { field: 'Age', min: 18 };
  expect(
    resolveRuleMessage('min', params, '', {
      override: 'col {min}',
      messages: { min: 'grid {min}' },
      locale: 'de',
    }),
  ).toBe('col 18');
  expect(
    resolveRuleMessage('min', params, '', {
      messages: { min: 'grid {min}' },
      locale: 'de',
    }),
  ).toBe('grid 18');
  expect(resolveRuleMessage('min', params, '', { locale: 'de-DE' })).toBe(
    'Age muss mindestens 18 sein',
  );
  expect(resolveRuleMessage('min', params, '', { locale: 'xx' })).toBe(
    'Age must be at least 18',
  );
});

it('merges rule and function errors and re-localizes without re-validating', () => {
  const api = createGrid<{ id: number; email: string }>({
    batching: 'sync',
    rows: [{ id: 1, email: 'bad' }],
    columns: [{ id: 'email', field: 'email' }],
    getRowId: (r) => r.id,
  });
  const custom = vi.fn(() => ({ key: 'custom', message: 'Custom' }));
  const v = createCellValidation(api, {
    columns: [
      {
        id: 'email',
        rules: [WarValidators.email(), WarValidators.minLength(5)],
        validators: custom,
      },
    ],
    getRowId: (r) => r.id,
  });
  const errors = v.getCellErrors('1', 'email');
  expect(errors.map((e) => e.key)).toEqual(['email', 'minLength', 'custom']);
  expect(errors[0]?.message).toBe('email must be a valid email address');
  expect(errors[2]?.message).toBe('Custom');
  custom.mockClear();
  v.setLocale('de');
  expect(custom).not.toHaveBeenCalled();
  expect(v.getCellErrors('1', 'email')[0]?.message).toBe(
    'email muss eine gültige E-Mail-Adresse sein',
  );
  expect(v.getDirection()).toBe('ltr');
  v.setLocale('ar');
  expect(v.getDirection()).toBe('rtl');
  expect(v.getLocale()).toBe('ar');
});
