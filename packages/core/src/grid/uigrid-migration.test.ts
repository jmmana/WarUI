import { describe, expect, it } from 'vitest';
import { migrateFromUiGrid } from './uigrid-migration.js';

describe('ui-grid migration', () => {
  it('maps known options and reports others', () => {
    const r = migrateFromUiGrid({
      data: [1],
      enableSorting: true,
      onRegisterApi: () => 0,
    });
    expect(r.options).toEqual({ rowData: [1], sortable: true });
    expect(r.unsupported).toEqual(['onRegisterApi']);
    expect(r.mapped).toContain('data -> rowData');
  });
});
