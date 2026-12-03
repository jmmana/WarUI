// @vitest-environment node
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';

it('exports nested fields and JSON types with schema metadata', () => {
  const row = {
    id: 3,
    customer: { name: 'Ada' },
    paid: true,
    date: new Date(0),
    missing: null,
  };
  const grid = createGrid({
    rows: [row],
    getRowId: (record) => record.id,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'customer.name' },
      { id: 'paid', field: 'paid' },
      { id: 'date', field: 'date' },
      { id: 'missing', field: 'missing' },
    ],
  });
  const result = grid.exportData({
    format: 'json',
    json: { nested: true, includeSchema: true, dateFormat: 'epoch' },
  });
  expect(result.fileName).toBe('export.json');
  expect(JSON.parse(result.text)).toMatchObject({
    rows: [
      { id: 3, customer: { name: 'Ada' }, paid: true, date: 0, missing: null },
    ],
    schema: [
      { type: 'number' },
      { type: 'string' },
      { type: 'boolean' },
      { type: 'date' },
      { type: 'null' },
    ],
  });
});

it('disambiguates headers, preserves arrays and reports non-finite numbers', () => {
  const cyclic: { self?: unknown } = {};
  cyclic.self = cyclic;
  const grid = createGrid({
    rows: [{ a: Infinity, b: cyclic }],
    columns: [
      { id: 'a', header: 'Value', field: 'a' },
      { id: 'b', header: 'Value', field: 'b' },
    ],
  });
  const warnings: string[] = [];
  grid.on('export:non-finite', ({ columnId }) => warnings.push(columnId));
  expect(
    JSON.parse(
      grid.exportData({ format: 'json', json: { keyField: 'header' } }).text,
    ),
  ).toEqual([{ Value: null, Value_2: { self: '[Circular]' } }]);
  expect(
    JSON.parse(
      grid.exportData({ format: 'json', json: { shape: 'arrays', indent: 0 } })
        .text,
    ),
  ).toEqual([[null, { self: '[Circular]' }]]);
  expect(warnings).toEqual(['a', 'a']);
});
