// The export code cannot be downloaded: the export rejects, reports it, and the grid keeps working.
import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';

vi.mock('./export-run.js', () => {
  throw new Error('offline');
});

it('reports the failed download and stays usable', async () => {
  const grid = createGrid({
    columns: [{ id: 'name', field: 'name' }],
    rows: [{ name: 'Ada' }],
    getRowId: (row) => row.name,
  });
  const reasons: unknown[] = [];
  grid.on('exportError', (event) => reasons.push(event));
  await expect(grid.runExport({ format: 'csv', output: 'string' })).rejects.toThrow();
  expect(reasons).toHaveLength(1);
  expect(grid.exportData({ format: 'csv', download: false }).text).toContain('Ada');
});
