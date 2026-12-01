import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { AsyncDataSource } from './data-source.js';
import { createOverlay, type OverlayChanged } from './overlay.js';

type Row = { id: number; name: string };
const rows: Row[] = [
  { id: 1, name: 'a' },
  { id: 2, name: 'b' },
];
const make = (data: Row[] = []) =>
  createGrid<Row>({
    batching: 'sync',
    rows: data,
    columns: [{ id: 'name', field: 'name' }],
    getRowId: (row) => row.id,
  });
const tick = () => new Promise((resolve) => setTimeout(resolve));

it('shows noRows when empty and hides when rows are added', () => {
  const api = make();
  const events: OverlayChanged[] = [];
  const overlay = createOverlay(api, {
    onOverlayChanged: (e) => events.push(e),
  });
  expect(overlay.getOverlay()).toBe('noRows');
  expect(overlay.getOverlayText()).toBe('No rows to show');
  api.setRows(rows);
  expect(overlay.getOverlay()).toBe('none');
  api.setRows([]);
  expect(events).toEqual([
    { type: 'none', previous: 'noRows' },
    { type: 'noRows', previous: 'none' },
  ]);
});

it('distinguishes no match from no data and honours custom text', () => {
  const api = make(rows);
  const overlay = createOverlay(api, { overlayNoMatchText: 'Nothing' });
  expect(overlay.getOverlay()).toBe('none');
  api.setPipeline({ filterText: { columnId: 'name', text: 'zzz' } });
  expect(overlay.getOverlay()).toBe('noMatch');
  expect(overlay.getOverlayText()).toBe('Nothing');
  api.setPipeline({});
  expect(overlay.getOverlay()).toBe('none');
});

it('suppresses the empty overlays', () => {
  const api = make();
  const overlay = createOverlay(api, { suppressNoRowsOverlay: true });
  expect(overlay.getOverlay()).toBe('none');
  overlay.setSuppressNoRowsOverlay(false);
  expect(overlay.getOverlay()).toBe('noRows');
});

it('gives loading and error precedence over empty states', async () => {
  const api = make();
  const overlay = createOverlay(api);
  let reject: (e: unknown) => void = () => undefined;
  api.setDataSource(
    new AsyncDataSource<Row>(
      () =>
        new Promise((_, r) => {
          reject = r;
        }),
    ),
  );
  expect(overlay.getOverlay()).toBe('loading');
  reject(new Error('x'));
  await tick();
  expect(overlay.getOverlay()).toBe('error');
});

it('supports manual show and hide until the next change', () => {
  const api = make(rows);
  const overlay = createOverlay(api);
  overlay.showNoRowsOverlay();
  expect(overlay.getOverlay()).toBe('noRows');
  overlay.hideOverlay();
  expect(overlay.getOverlay()).toBe('none');
  api.setSelection(['1']);
  expect(overlay.getOverlay()).toBe('none');
});

it('stops notifying after dispose', () => {
  const api = make(rows);
  const listener = vi.fn();
  const overlay = createOverlay(api, { onOverlayChanged: listener });
  overlay.dispose();
  api.setRows([]);
  expect(listener).not.toHaveBeenCalled();
});
