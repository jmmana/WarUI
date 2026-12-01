import { expect, it } from 'vitest';
import {
  configSchemaVersion,
  createGridFromConfig,
  gridConfigFunctionKeys,
  validateConfig,
  type GridConfig,
} from './config.js';
import { GridConfigError } from './create-grid.js';

type Row = { id: number; name: string };
const base: GridConfig<Row> = {
  columns: [
    { id: 'id', field: 'id' },
    { id: 'name', field: 'name', headerName: 'Name' },
  ],
  rowData: [
    { id: 1, name: 'a' },
    { id: 2, name: 'b' },
  ],
};

it('exposes the schema version and accepts a valid config', () => {
  expect(configSchemaVersion).toBe(1);
  expect(gridConfigFunctionKeys).toContain('getRowId');
  const result = validateConfig({ ...base, schemaVersion: 1 });
  expect(result).toEqual({
    valid: true,
    errors: [],
    warnings: [],
    functionKeys: [],
  });
});

it('returns stable error codes', () => {
  const bad = {
    schemaVersion: 9,
    columns: [{ id: 'a' }, { id: 'a' }, { id: '' }, { id: 'b', width: -1 }],
    rowData: [1],
  };
  const codes = validateConfig(bad).errors.map((e) => e.code);
  expect(codes).toEqual([
    'config.schema-version',
    'column.duplicate',
    'column.id',
    'column.width',
    'config.row',
  ]);
  expect(validateConfig(bad)).toEqual(validateConfig(bad));
  expect(validateConfig(null).errors[0]?.code).toBe('config.not-object');
  expect(validateConfig({}).errors.map((e) => e.code)).toEqual([
    'config.columns',
    'config.rowData',
  ]);
});

it('flags function-valued keys and rejects wrong types', () => {
  const result = validateConfig({
    ...base,
    getRowId: (row: Row) => row.id,
    columns: [{ id: 'x', comparator: () => 0, valueGetter: 'no' }],
  });
  expect(result.functionKeys).toEqual(['columns[0].comparator', 'getRowId']);
  expect(result.errors.map((e) => e.code)).toEqual(['column.function-type']);
  expect(validateConfig({ ...base, getRowId: 1 }).errors[0]?.code).toBe(
    'config.get-row-id',
  );
});

it('warns about unknown keys without failing', () => {
  const result = validateConfig({
    ...base,
    extra: 1,
    columns: [{ id: 'a', colour: 'red' }],
  });
  expect(result.valid).toBe(true);
  expect(result.warnings.map((w) => w.code)).toEqual([
    'config.unknown-key',
    'column.unknown-key',
  ]);
});

it('checks the config at mount and applies default column options', () => {
  const grid = createGridFromConfig({
    ...base,
    defaultColDef: { width: 120 },
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name', width: 90 },
    ],
  });
  expect(grid.getRowCount()).toBe(2);
  expect(grid.getColumns().map((c) => c.width)).toEqual([120, 90]);
  expect(() => createGridFromConfig({ ...base, schemaVersion: 2 })).toThrow(
    GridConfigError,
  );
});
