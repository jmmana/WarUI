import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  importJson,
  jsonToImportTable,
  parseJsonImport,
  parseJsonText,
} from './json-import.js';
import { validateImport } from './import-validation.js';

describe('JSON import', () => {
  it('locates rows with rowsPath', () => {
    const t = parseJsonImport('{"data":{"items":[{"a":1},{"a":2}]}}', {
      rowsPath: 'data.items',
    });
    expect(t.headers).toEqual(['a']);
    expect(t.rows).toEqual([[1], [2]]);
  });
  it('names candidate keys for a top-level object', () => {
    expect(() => parseJsonImport('{"data":[],"meta":{},"items":[]}')).toThrow(
      /data, items/u,
    );
  });
  it('flattens nested objects with a depth limit and unions keys', () => {
    const json = '[{"a":{"b":{"c":1}},"x":1},{"y":true}]';
    const t = parseJsonImport(json, { flattenNested: true });
    expect(t.headers).toEqual(['a.b.c', 'x', 'y']);
    expect(t.rows).toEqual([
      [1, 1, null],
      [null, null, true],
    ]);
    const shallow = parseJsonImport(json, { flattenNested: true, maxDepth: 1 });
    expect(shallow.headers).toEqual(['a.b', 'x', 'y']);
    expect(shallow.rows[0]?.[0]).toBe('{"c":1}');
    expect(parseJsonImport(json).rows[0]?.[0]).toBe('{"b":{"c":1}}');
  });
  it('reads arrays of arrays', () => {
    const t = parseJsonImport('[["n","m"],[1,2]]');
    expect(t).toEqual({
      headers: ['n', 'm'],
      rows: [[1, 2]],
      sourceLines: [2],
    });
    expect(parseJsonImport('[[1,2]]', { hasHeader: false }).headers).toEqual([
      'Column 1',
      'Column 2',
    ]);
  });
  it('reports parse errors with line, column and offset', () => {
    expect(() => parseJsonText('{\n  "a": 1,\n  "b": ]\n}')).toThrow(
      /line 3, column 8 \(offset 19\)/u,
    );
    expect(() => parseJsonText('[1, 2')).toThrow(/offset 5/u);
    expect(() => parseJsonText('{"a" 1}')).toThrow(/Expected ":"/u);
    expect(() => parseJsonText('[01]')).toThrow(/Expected ","/u);
    expect(() => parseJsonText('"a\\q"')).toThrow(/escape/u);
  });
  it('rejects mixed rows', () => {
    expect(() => jsonToImportTable([{ a: 1 }, [1]])).toThrow(/row 2/u);
  });
  it('passes typed cells through validation', async () => {
    const columns = [
      { id: 'n', importType: 'number' as const, required: true },
      { id: 'b', importType: 'boolean' as const },
      { id: 'd', importType: 'date' as const },
    ];
    const r = await validateImport(columns, {
      format: 'json',
      text: '[{"n":5,"b":true,"d":0},{"n":null,"b":null,"d":"2024-01-02"}]',
      onInvalid: 'importWithErrors',
    });
    expect(r.rows[0]).toEqual({ n: 5, b: true, d: new Date(0) });
    expect(r.getImportReport().errors).toEqual([
      { line: 2, column: 'n', message: 'Value is required.' },
    ]);
    expect(r.rows[1]?.b).toBeNull();
  });
  it('round-trips an F07 schema export', async () => {
    const rows = [
      {
        id: 1,
        name: 'Ada',
        ok: true,
        at: new Date('2024-03-01T10:00:00.000Z'),
        note: null,
      },
      {
        id: 2,
        name: 'Lin',
        ok: false,
        at: new Date('2024-04-02T00:00:00.000Z'),
        note: null,
      },
    ];
    const grid = createGrid({
      rows,
      columns: [
        { id: 'id', field: 'id', header: 'ID' },
        { id: 'name', field: 'name', header: 'Name' },
        { id: 'ok', field: 'ok', header: 'OK' },
        { id: 'at', field: 'at', header: 'At' },
        { id: 'note', field: 'note', header: 'Note' },
      ],
    } as never);
    for (const shape of ['objects', 'arrays'] as const) {
      const { text } = grid.exportData({
        format: 'json',
        json: { includeSchema: true, shape },
      }) as { text: string };
      const columns = ['id', 'name', 'ok', 'at', 'note'].map((id) => ({ id }));
      const result = await validateImport(columns, { format: 'json', text });
      expect(result.rows).toEqual(rows);
      expect(result.getImportReport().invalidCount).toBe(0);
    }
  });
  it('importJson maps nested paths headlessly', () => {
    const r = importJson([{ id: 'city', importAliases: ['address.city'] }], {
      format: 'json',
      text: '[{"address":{"city":"Oslo"}}]',
      flattenNested: true,
    });
    expect(r.importedRows).toEqual([{ city: 'Oslo' }]);
  });
});
