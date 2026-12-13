// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { createHeadlessGrid } from './headless-grid.js';

const rows = [
  { id: 'a', n: 3 },
  { id: 'b', n: 1 },
  { id: 'c', n: 2 },
];
const columns = [
  { id: 'id', field: 'id' as const },
  { id: 'n', field: 'n' as const },
  { id: 'hid', field: 'n' as const, hidden: true },
];
describe('GRID-A26-F17 headless mode', () => {
  it('runs without a DOM and matches the row model of a plain grid', () => {
    expect(typeof (globalThis as { document?: unknown }).document).toBe(
      'undefined',
    );
    const h = createHeadlessGrid({ rows, columns, getRowId: (r) => r.id });
    const plain = createGrid({
      rows,
      columns,
      getRowId: (r) => r.id,
      batching: 'sync',
    });
    h.dispatch({ type: 'sort', sort: [{ columnId: 'n', direction: 'asc' }] });
    plain.setSort([{ columnId: 'n', direction: 'asc' }]);
    expect(h.getRowModel().visible).toEqual(plain.getRowModel().visible);
    expect(h.getVisibleColumns()).toEqual(['id', 'n']);
  });
  it('fires subscriptions and events and serializes the snapshot', () => {
    const h = createHeadlessGrid({ rows, columns, getRowId: (r) => r.id });
    const seen: number[] = [];
    const off = h.subscribe((s) => seen.push(s.selection.length));
    const events: string[] = [];
    h.api.on('selectionChanged', (e) => events.push(e.rowIds.join()));
    h.dispatch({ type: 'select', rowIds: ['a', 'b'] });
    off();
    expect(seen).toEqual([2]);
    expect(events).toEqual(['a,b']);
    expect(JSON.parse(JSON.stringify(h.snapshot()))).toEqual(h.snapshot());
  });
  it('reports plugins that need the DOM as incompatible', () => {
    const h = createHeadlessGrid({ rows, columns }, [
      { id: 'charts', requiresDom: true },
      { id: 'audit' },
    ]);
    expect(h.incompatiblePlugins).toEqual(['charts']);
  });
});
