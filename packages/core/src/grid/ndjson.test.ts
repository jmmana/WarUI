import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { parseImportTable } from './import-parsers.js';
import {
  exportNdjson,
  importNdjson,
  NdjsonImportError,
  parseNdjson,
} from './ndjson.js';

const text = '{"id":1,"name":"Ada"}\n\n{"id":2,"name":"Grace","extra":true}\r\nnot json\n[1]\n{"id":3}';

describe('NDJSON import', () => {
  it('turns each valid line into a row and ignores blank lines', () => {
    const { table, errors } = parseNdjson(text);
    expect(table.headers).toEqual(['id', 'name', 'extra']);
    expect(table.rows).toEqual([
      [1, 'Ada', null],
      [2, 'Grace', true],
      [3, null, null],
    ]);
    expect(table.sourceLines).toEqual([1, 3, 6]);
    expect(errors.map((e) => e.line)).toEqual([4, 5]);
  });

  it('fails on the first invalid line when configured', () => {
    expect(() => parseNdjson(text, { onInvalid: 'fail' })).toThrow(
      NdjsonImportError,
    );
    expect(() => parseNdjson(text, { onInvalid: 'fail' })).toThrow(/line 4/u);
  });

  it('reads streams chunked in the middle of lines and multi-byte characters', async () => {
    const bytes = new TextEncoder().encode('{"n":"ñ"}\n{"n":"ü"}\n');
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let i = 0; i < bytes.length; i += 3)
          controller.enqueue(bytes.slice(i, i + 3));
        controller.close();
      },
    });
    const result = await importNdjson(stream);
    expect(result.table.rows).toEqual([['ñ'], ['ü']]);
  });

  it('reports errors through the callback and honours abort', async () => {
    const seen: number[] = [];
    await importNdjson(text, { onError: (e) => seen.push(e.line) });
    expect(seen).toEqual([4, 5]);
    const controller = new AbortController();
    controller.abort();
    await expect(importNdjson(text, { signal: controller.signal })).rejects.toThrow();
  });

  it('ignores prototype keys', () => {
    const { table } = parseNdjson('{"__proto__":1,"a":2}');
    expect(table.headers).toEqual(['a']);
  });

  it('is detected by the import registry', async () => {
    const table = await parseImportTable({ text: '{"a":1}\n{"a":2}\n', fileName: 'x.ndjson' });
    expect(table.rows).toEqual([[1], [2]]);
    await expect(
      parseImportTable({ text: '{"a":1}\nbad\n', format: 'ndjson' }),
    ).rejects.toThrow(/line 2/u);
  });
});

describe('NDJSON export', () => {
  it('writes one object per line using export column settings', async () => {
    const grid = createGrid({
      rows: [
        { id: 1, name: 'Ada', secret: 'x' },
        { id: 2, name: 'Grace', secret: 'y' },
      ],
      columns: [
        { id: 'id', field: 'id' },
        { id: 'name', field: 'name' },
        { id: 'secret', field: 'secret', exportable: false },
      ],
      getRowId: (row) => String(row.id),
    });
    const file = await exportNdjson(grid);
    expect(file.fileName).toMatch(/\.jsonl$/u);
    const lines = (file.text ?? '').trimEnd().split('\n').map((l) => JSON.parse(l) as Record<string, unknown>);
    expect(lines).toHaveLength(2);
    expect(Object.keys(lines[0] ?? {})).toEqual(['id', 'name']);
  });
});
