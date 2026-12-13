import { describe, expect, it } from 'vitest';
import {
  gridBindDataTable,
  type GridDataTable,
} from './ado-datatable-binding.js';

const table: GridDataTable = {
  columns: [
    { name: 'Id', dataType: 'Int32' },
    { name: 'Name', dataType: 'String' },
  ],
  rows: [
    { state: 'Unchanged', values: [1, 'Ada'] },
    { state: 'Deleted', values: [2, 'Gone'] },
    { state: 'Added', values: [3, '<DBNull>'] },
  ],
};
describe('ado datatable binding', () => {
  it('maps column types without a typed model', () => {
    expect(gridBindDataTable(table).columns.map((c) => c.type)).toEqual([
      'number',
      'text',
    ]);
  });
  it('skips deleted rows and turns DBNull into null', () => {
    expect(gridBindDataTable(table).rowData).toEqual([
      { Id: 1, Name: 'Ada' },
      { Id: 3, Name: null },
    ]);
  });
});
