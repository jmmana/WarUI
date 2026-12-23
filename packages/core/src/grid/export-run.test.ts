// The export code arrives when the first export runs: a grid that is gone by then rejects, and an
// aborted export does not produce a file.
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';

const createPeople = () =>
  createGrid({
    columns: [{ id: 'name', field: 'name' }],
    rows: [{ name: 'Ada' }],
    getRowId: (row) => row.name,
  });

it('exports once the code has arrived', async () => {
  const result = await createPeople().runExport({ format: 'csv', output: 'string' });
  expect(result).toMatchObject({ rowCount: 1 });
});

it('rejects when the grid is disposed while the code loads', async () => {
  const grid = createPeople();
  const running = grid.runExport({ format: 'csv', output: 'string' });
  grid.dispose();
  await expect(running).rejects.toThrow();
});

it('honours an abort that happens while the code loads', async () => {
  const cancel = new AbortController();
  const running = createPeople().runExport({ format: 'csv', output: 'string', signal: cancel.signal });
  cancel.abort();
  await expect(running).rejects.toThrow(/abort/i);
});
