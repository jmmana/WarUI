import { describe, expect, it } from 'vitest';
import { ArrowError, exportArrow, importArrow } from './arrow-ipc.js';

const rows = [
  {
    id: 1,
    price: 2.5,
    name: 'Ada',
    ok: true,
    at: new Date('2026-01-02T03:04:05.678Z'),
  },
  { id: 2, price: null, name: null, ok: false, at: null },
  { id: -3, price: 1e9, name: 'Ünï', ok: null, at: new Date(0) },
];
describe('GRID-A20-F46 Arrow IPC', () => {
  it('writes the stream framing', () => {
    const bytes = exportArrow({ columns: ['id'], rows });
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0xffffffff);
    expect(view.getUint32(bytes.length - 8, true)).toBe(0xffffffff);
    expect(view.getUint32(bytes.length - 4, true)).toBe(0);
    expect((view.getInt32(4, true) + 8) % 8).toBe(0);
  });
  it('round-trips types, nulls and unicode', () => {
    const table = importArrow(
      exportArrow({ columns: ['id', 'price', 'name', 'ok', 'at'], rows }),
    );
    expect(table.columns.map((c) => [c.name, c.type])).toEqual([
      ['id', 'int32'],
      ['price', 'float64'],
      ['name', 'utf8'],
      ['ok', 'bool'],
      ['at', 'timestamp'],
    ]);
    expect(table.rows).toEqual(rows);
  });
  it('honours explicit types, batches and column selection', () => {
    const many = Array.from({ length: 25 }, (_, i) => ({
      n: i,
      d: new Date(i * 86400000),
    }));
    const bytes = exportArrow({
      columns: [
        { name: 'n', type: 'int64' },
        { name: 'd', type: 'date32' },
      ],
      rows: many,
      batchSize: 10,
    });
    const all = importArrow(bytes);
    expect(all.rows).toEqual(many);
    expect(importArrow(bytes, { columns: ['n'] }).rows[24]).toEqual({ n: 24 });
  });
  it('reports compression and invalid input instead of guessing', () => {
    expect(() =>
      exportArrow({ columns: ['id'], rows, compression: 'zstd' }),
    ).toThrow(ArrowError);
    expect(() => importArrow(new Uint8Array(16))).toThrow(ArrowError);
  });
});
