// @vitest-environment happy-dom
// The bars' code cannot be downloaded: the grid reports it and keeps working.
import { expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

vi.mock('./element-chrome.js', () => {
  throw new Error('offline');
});

type Row = { id: number; name: string };
defineWarGrid();

it('reports the failed download and stays usable', async () => {
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  const errors: unknown[] = [];
  element.addEventListener('war-error', (event) => errors.push(event));
  element.columns = [{ id: 'name', field: 'name', header: 'Name' }];
  element.rowData = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Bo' }];
  element.toolbar = { search: true };
  document.body.append(element);
  await vi.waitFor(() => expect(errors).toHaveLength(1));
  expect(element.querySelector('.wg-toolbar')).toBeNull();
  element.quickFilter = 'bo';
  await vi.waitFor(() => expect(element.api!.getVisibleRows()).toHaveLength(1));
});
