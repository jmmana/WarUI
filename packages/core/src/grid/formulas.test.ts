// @vitest-environment node
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createFormulaModule,
  evaluateExpression,
  type FormulaCommitted,
} from './formulas.js';

type Row = { id: number; qty: number; price: number; total: string };
const data = (): Row[] => [
  { id: 1, qty: 2, price: 10, total: '=B1*C1' },
  { id: 2, qty: 3, price: 5, total: ' =B2*C2' },
  { id: 3, qty: 1, price: 4, total: '=' },
];
const make = (
  formulas?: { enabled?: boolean; prefix?: string },
  extra: {
    columns?: { id: string; allowFormulas?: boolean; editable?: boolean }[];
    onFormulaCommitted?: (e: FormulaCommitted) => void;
  } = {},
) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: data(),
    getRowId: (r) => r.id,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'qty', field: 'qty' },
      { id: 'price', field: 'price' },
      { id: 'total', field: 'total' },
    ],
  });
  return {
    api,
    mod: createFormulaModule(api, { ...(formulas && { formulas }), ...extra }),
  };
};

it('is off by default and renders the raw string', () => {
  const { mod } = make();
  expect(mod.isEnabled()).toBe(false);
  expect(mod.isFormulaCell('1', 'total')).toBe(false);
  expect(mod.getDisplayValue('1', 'total')).toBe('=B1*C1');
  expect(mod.getCellDescription('1', 'total')).toBe('');
});

it('evaluates formulas when enabled and toggles at runtime', () => {
  const { mod } = make({ enabled: true });
  const changed = vi.fn();
  mod.onChange(changed);
  expect(mod.getDisplayValue('1', 'total')).toBe('20');
  expect(mod.getCellDescription('1', 'total')).toBe('formula');
  mod.setEnabled(false);
  expect(mod.getDisplayValue('1', 'total')).toBe('=B1*C1');
  mod.setEnabled(true);
  expect(changed).toHaveBeenCalledTimes(2);
  expect(mod.getDisplayValue('1', 'total')).toBe('20');
});

it('treats a lone prefix and leading whitespace as text', () => {
  const { mod } = make({ enabled: true });
  expect(mod.isFormulaCell('2', 'total')).toBe(false);
  expect(mod.getDisplayValue('2', 'total')).toBe(' =B2*C2');
  expect(mod.isFormulaCell('3', 'total')).toBe(false);
  expect(mod.getDisplayValue('3', 'total')).toBe('=');
});

it('respects allowFormulas, editable and a custom prefix', () => {
  const off = make(
    { enabled: true },
    { columns: [{ id: 'total', allowFormulas: false }] },
  );
  expect(off.mod.isFormulaCell('1', 'total')).toBe(false);
  const ro = make(
    { enabled: true },
    { columns: [{ id: 'total', editable: false }] },
  );
  expect(ro.mod.getDisplayValue('1', 'total')).toBe('=B1*C1');
  const plus = make({ enabled: true, prefix: '+' });
  expect(plus.mod.isFormulaCell('1', 'total')).toBe(false);
  plus.mod.commit('1', 'total', '+B1+C1');
  expect(plus.mod.getDisplayValue('1', 'total')).toBe('12');
  expect(() => plus.mod.setPrefix('')).toThrow();
});

it('fires formulaCommitted once for a formula commit and never for text', () => {
  const onFormulaCommitted = vi.fn();
  const { api, mod } = make({ enabled: true }, { onFormulaCommitted });
  mod.commit('1', 'total', '=B1+C1*2');
  expect(onFormulaCommitted).toHaveBeenCalledTimes(1);
  expect(onFormulaCommitted).toHaveBeenCalledWith({
    rowId: '1',
    columnId: 'total',
    value: '=B1+C1*2',
    result: 22,
    error: false,
  });
  expect(api.getRowNode('1')?.data.total).toBe('=B1+C1*2');
  mod.commit('1', 'total', 'hello');
  mod.commit('1', 'total', '=');
  expect(onFormulaCommitted).toHaveBeenCalledTimes(1);
});

it('reports errors and cycles as #ERROR', () => {
  const { mod } = make({ enabled: true });
  mod.commit('1', 'total', '=C1/0');
  expect(mod.getDisplayValue('1', 'total')).toBe('#ERROR');
  mod.commit('1', 'total', '=D1');
  expect(mod.getDisplayValue('1', 'total')).toBe('#ERROR');
  mod.commit('1', 'total', '=(B1');
  expect(mod.getDisplayValue('1', 'total')).toBe('#ERROR');
});

it('evaluates expressions', () => {
  const ref = (c: number, r: number) => c * 10 + r;
  expect(evaluateExpression('1+2*3', ref)).toBe(7);
  expect(evaluateExpression('-(1+2)*3', ref)).toBe(-9);
  expect(evaluateExpression('A1+B2', ref)).toBe(1 + 12);
  expect(() => evaluateExpression('1 +', ref)).toThrow();
});

it('keeps the parser out of the core grid sources', () => {
  const cwd = fileURLToPath(new URL('.', import.meta.url));
  const files = globSync('**/*.ts', { cwd, exclude: ['**/*.test.ts'] });
  const importers = files.filter(
    (file) =>
      file !== 'formulas.ts' &&
      !/(^|\/)(exports|[^/]+\.exports)\.ts$/.test(file) &&
      /from\s+['"]\.\/formulas\.js['"]/.test(
        readFileSync(new URL(file, import.meta.url), 'utf8'),
      ),
  );
  expect(importers).toEqual([]);
});
