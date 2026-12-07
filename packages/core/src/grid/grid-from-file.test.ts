import { describe, expect, it, vi } from 'vitest';
import { createGridFromFile, columnsFromDefs } from './grid-from-file.js';

const file = (name: string, text: string, type = '') => ({
  name,
  type,
  arrayBuffer: async () => new TextEncoder().encode(text).buffer as ArrayBuffer,
});
const csv =
  'Name,Joined,Amount,Active,Name,\nAda,2024-01-05,10.5,yes,x\nGrace,2024-02-10,20,no,y,extra\nAlan,2024-03-01,5,yes\n';

describe('createGridFromFile', () => {
  it('builds unique columns from the header row and infers types', async () => {
    const events: string[] = [];
    const result = await createGridFromFile(file('people.csv', csv), {
      gridCreated: (e) => events.push(e.status),
    });
    expect(result.status).toBe('created');
    expect(result.getColumnDefs().map((c) => c.header)).toEqual([
      'Name',
      'Joined',
      'Amount',
      'Active',
      'Name (2)',
      'Column 6',
    ]);
    expect(result.getColumnDefs().map((c) => c.type)).toEqual([
      'string', 'date', 'number', 'boolean', 'string', 'string',
    ]);
    expect(result.rows[0]).toMatchObject({ c3: 10.5, c4: true });
    expect(result.rows[0]?.c2).toBeInstanceOf(Date);
    expect(result.message).toBe('Loaded 3 rows and 6 columns');
    expect(result.grid.getRowCount()).toBe(3);
    expect(events).toEqual(['created']);
  });

  it('numbers the columns without a header row and keeps text without inference', async () => {
    const result = await createGridFromFile(file('x.csv', '1,2\n3,4\n'), {
      headerRow: false,
      inferTypes: false,
    });
    expect(result.getColumnDefs().map((c) => c.header)).toEqual(['Column 1', 'Column 2']);
    expect(result.rows).toHaveLength(2);
    expect(result.getColumnDefs().every((c) => c.type === 'string')).toBe(true);
  });

  it('honours maxRows and reads NDJSON by extension', async () => {
    const result = await createGridFromFile(
      file('log.ndjson', '{"a":1}\n{"a":2}\n{"a":3}\n'),
      { maxRows: 2 },
    );
    expect(result.rowCount).toBe(2);
    expect(result.truncated).toBe(true);
  });

  it('leaves an empty grid and a clear error for an unparseable file', async () => {
    const result = await createGridFromFile(file('bad.xlsx', 'not a zip'));
    expect(result.status).toBe('failed');
    expect(result.error).toBeTruthy();
    expect(result.grid.getRowCount()).toBe(0);
    expect(result.message).toContain('bad.xlsx');
  });

  it('asks before replacing existing data', async () => {
    const confirmReplace = vi.fn(() => false);
    const result = await createGridFromFile(file('a.csv', 'a\n1\n'), {
      existingRowCount: 10,
      confirmReplace,
    });
    expect(confirmReplace).toHaveBeenCalledWith({ fileName: 'a.csv', existingRowCount: 10 });
    expect(result.status).toBe('declined');
    expect(result.rowCount).toBe(0);
  });

  it('handles very wide files and saved definitions round-trip', async () => {
    const width = 300;
    const header = Array.from({ length: width }, (_, i) => `h${i}`).join(',');
    const row = Array.from({ length: width }, (_, i) => i).join(',');
    const result = await createGridFromFile(file('wide.csv', `${header}\n${row}\n`));
    expect(result.columnCount).toBe(width);
    const columns = columnsFromDefs(result.getColumnDefs());
    expect(columns).toHaveLength(width);
    expect(columns[5]?.header).toBe('h5');
  });
});
