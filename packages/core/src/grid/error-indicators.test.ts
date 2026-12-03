import { expect, it, vi } from 'vitest';
import { createCellValidation } from './cell-validation.js';
import { createGrid, GridConfigError } from './create-grid.js';
import { createErrorIndicators } from './error-indicators.js';

type Row = { id: number; price: number };
const make = (extra = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [
      { id: 1, price: 5 },
      { id: 2, price: 0 },
    ],
    columns: [{ id: 'price', field: 'price' }],
    getRowId: (r) => r.id,
  });
  const validation = createCellValidation(api, {
    columns: [
      {
        id: 'price',
        validators: [
          (v) =>
            Number(v) > 0
              ? null
              : { key: 'min', message: 'Price must be greater than 0' },
          (v) =>
            Number.isInteger(Number(v))
              ? null
              : { key: 'integer', message: 'Whole numbers only' },
        ],
      },
    ],
    getRowId: (r) => r.id,
  });
  return { validation, ind: createErrorIndicators(validation, extra) };
};

it('adds non-color cues and links aria-describedby only while invalid', () => {
  const { validation, ind } = make();
  const bad = ind.getIndicator('2', 'price');
  expect(bad).toMatchObject({
    invalid: true,
    border: true,
    icon: true,
    corner: true,
    className: 'war-cell--invalid',
    announcement: 'Invalid: Price must be greater than 0',
  });
  expect(bad.describedBy).toBe(bad.tooltipId);
  const good = ind.getIndicator('1', 'price');
  expect(good.describedBy).toBeUndefined();
  expect(good.className).toBe('');
  expect(ind.cellClassRules.invalid('2', 'price')).toBe(true);
  validation.commit('2', 'price', 3);
  expect(ind.getIndicator('2', 'price').describedBy).toBeUndefined();
});

it('honours indicator styles and lists multiple errors', () => {
  const { validation, ind } = make({ validationIndicator: 'icon' });
  validation.commit('2', 'price', -1.5);
  const i = ind.getIndicator('2', 'price');
  expect([i.border, i.icon, i.corner]).toEqual([false, true, false]);
  expect(i.messages).toHaveLength(2);
  ind.setValidationIndicator('corner');
  expect(ind.getIndicator('2', 'price').corner).toBe(true);
  expect(() => ind.setValidationIndicator('x' as never)).toThrow(
    GridConfigError,
  );
});

it('shows the popover by trigger and dismisses with Escape', () => {
  const onChange = vi.fn();
  const { ind } = make({ onChange });
  expect(ind.getIndicator('2', 'price').visible).toBe(false);
  ind.setHoveredCell('2', 'price');
  expect(ind.getIndicator('2', 'price').visible).toBe(false);
  ind.setFocusedCell('2', 'price');
  expect(ind.getIndicator('2', 'price').visible).toBe(true);
  expect(ind.dismiss()).toBe(true);
  expect(ind.getIndicator('2', 'price').visible).toBe(false);
  expect(ind.dismiss()).toBe(false);
  ind.setFocusedCell('1', 'price');
  ind.setFocusedCell('2', 'price');
  expect(ind.getIndicator('2', 'price').visible).toBe(true);
  ind.setShowErrorOn('always');
  ind.setFocusedCell(undefined);
  expect(ind.getIndicator('2', 'price').visible).toBe(true);
  ind.setShowErrorOn('hover');
  expect(ind.getIndicator('2', 'price').visible).toBe(true);
  expect(onChange).toHaveBeenCalled();
  expect(() => ind.setShowErrorOn('x' as never)).toThrow(GridConfigError);
});

it('supports a custom error template', () => {
  const { ind } = make({
    errorTemplate: (errors: readonly { key: string }[]) =>
      `Fix: ${errors.map((e) => e.key).join('+')}`,
  });
  expect(ind.getIndicator('2', 'price').message).toBe('Fix: min');
});
