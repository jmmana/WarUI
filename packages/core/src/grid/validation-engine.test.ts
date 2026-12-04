import { expect, it, vi } from 'vitest';
import { createValidationEngine } from './validation-engine.js';

type Row = { id: string; qty: number; sku: string };
const row: Row = { id: '1', qty: -1, sku: 'A' };
const positive = (value: unknown) =>
  (value as number) >= 0 ? undefined : 'Quantity must be >= 0';

it('queries results without a renderer and follows each policy', async () => {
  const engine = createValidationEngine<Row>({
    validators: { qty: [positive] },
  });
  const blocked = await engine.validateCell('1', 'qty', -1, row);
  expect(blocked).toMatchObject({ valid: false, commit: false });
  expect(engine.getValidationErrors()).toEqual([
    { rowId: '1', columnId: 'qty', message: 'Quantity must be >= 0' },
  ]);
  engine.setPolicy('commit-with-error');
  expect((await engine.validateCell('1', 'qty', -1, row)).commit).toBe(true);
  engine.setPolicy('warn');
  expect((await engine.validateCell('1', 'qty', -1, row)).commit).toBe(true);
  const ok = await engine.validateCell('1', 'qty', 3, row);
  expect(ok).toMatchObject({ valid: true, commit: true });
  expect(engine.getValidationErrors()).toEqual([]);
});

it('passes an AbortSignal and cancels an older pending validation', async () => {
  const signals: AbortSignal[] = [];
  const engine = createValidationEngine<Row>({
    validators: {
      sku: [
        (value, { signal }) => {
          signals.push(signal);
          return new Promise((resolve) =>
            setTimeout(
              () => resolve(value === 'dup' ? 'Duplicate SKU' : null),
              10,
            ),
          );
        },
      ],
    },
  });
  const first = engine.validateCell('1', 'sku', 'dup', row);
  expect(engine.isPending('1', 'sku')).toBe(true);
  const second = engine.validateCell('1', 'sku', 'new', row);
  expect(signals[0]?.aborted).toBe(true);
  expect((await first).superseded).toBe(true);
  expect((await second).valid).toBe(true);
  expect(engine.isPending('1', 'sku')).toBe(false);
});

it('runs row validators after cell validators and supports cross-field rules', async () => {
  const order: string[] = [];
  const engine = createValidationEngine<Row>({
    validators: {
      qty: [
        () => {
          order.push('cell');
          return undefined;
        },
      ],
    },
    rowValidators: [
      (r) => {
        order.push('row');
        return r.qty === 0 && r.sku === 'A' ? 'A needs stock' : undefined;
      },
    ],
  });
  const result = await engine.validateCell('1', 'qty', 0, { ...row, qty: 0 });
  expect(order).toEqual(['cell', 'row']);
  expect(result.valid).toBe(false);
});

it('treats a throwing validator as an error', async () => {
  const engine = createValidationEngine<Row>({
    validators: {
      qty: [
        () => {
          throw new Error('boom');
        },
      ],
    },
  });
  const result = await engine.validateCell('1', 'qty', 1, row);
  expect(result.errors[0]?.message).toBe('Validator failed: boom');
});

it('drops a removed row, aborting its pending validation', async () => {
  const engine = createValidationEngine<Row>({
    validators: {
      sku: [() => new Promise((r) => setTimeout(() => r('bad'), 10))],
    },
  });
  const pending = engine.validateCell('1', 'sku', 'x', row);
  engine.removeRow('1');
  expect((await pending).superseded).toBe(true);
  expect(engine.getValidationErrors()).toEqual([]);
});

it('validates 10k rows in chunks and resolves with a summary', async () => {
  const yieldControl = vi.fn(() => Promise.resolve());
  const engine = createValidationEngine<Row>({
    validators: { qty: [positive] },
    chunkSize: 1000,
    yieldControl,
  });
  const rows = Array.from({ length: 10_000 }, (_, i) => ({
    id: String(i),
    row: { id: String(i), qty: i % 100 === 0 ? -1 : 1, sku: 'A' },
  }));
  const summary = await engine.validate(rows);
  expect(yieldControl).toHaveBeenCalledTimes(10);
  expect(summary).toMatchObject({ total: 10_000, invalid: 100 });
  expect(summary.message).toBe('100 of 10000 rows have validation errors');
});

it('exposes aria-invalid and aria-describedby for invalid cells only', async () => {
  const engine = createValidationEngine<Row>({
    validators: { qty: [positive] },
  });
  const listener = vi.fn();
  engine.on(listener);
  await engine.validateCell('1', 'qty', -1, row);
  expect(engine.getCellAria('1', 'qty', 'err-1')).toEqual({
    'aria-invalid': 'true',
    'aria-describedby': 'err-1',
  });
  expect(engine.getCellAria('1', 'sku', 'err-2')).toEqual({});
  expect(listener).toHaveBeenCalled();
});
