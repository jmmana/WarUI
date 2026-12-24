// @vitest-environment happy-dom
// The panel and palette code cannot be downloaded: the grid reports it and keeps working.
import { expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

vi.mock('./workspace-panels.js', () => {
  throw new Error('offline');
});
vi.mock('./workspace-palette.js', () => {
  throw new Error('offline');
});

type Row = { id: number; name: string };
defineWarGrid();

it('reports the failed downloads and stays usable', async () => {
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  const errors: unknown[] = [];
  element.addEventListener('war-error', (event) => errors.push(event));
  element.columns = [{ id: 'name', field: 'name', header: 'Name' }];
  element.rowData = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Bo' }];
  element.sideBar = true;
  element.commandPalette = true;
  document.body.append(element);
  expect(element.openToolPanel('columns')).toBe(true);
  element.openCommandPalette();
  await vi.waitFor(() => expect(errors).toHaveLength(2));
  element.closeToolPanel();
  element.quickFilter = 'bo';
  await vi.waitFor(() => expect(element.api!.getVisibleRows()).toHaveLength(1));
});
