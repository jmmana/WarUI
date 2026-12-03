import { expect, it, vi } from 'vitest';
import { createAriaCounts } from './aria-counts.js';
import { createGrid, GridConfigError } from './create-grid.js';

type Row = { id: number; name: string };
const rows: Row[] = [1, 2, 3, 4, 5].map((id) => ({ id, name: `n${id}` }));
const make = (hidden = false) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name', hidden },
    ],
    getRowId: (r) => r.id,
  });

it('adds header rows to the data rows and counts visible columns', () => {
  const c = createAriaCounts(make());
  expect(c.getAriaRowCount()).toBe(6);
  expect(c.getAriaColCount()).toBe(2);
  expect(createAriaCounts(make(true)).getAriaColCount()).toBe(1);
  expect(
    createAriaCounts(make(), { headerRowLevels: 2 }).getAriaRowCount(),
  ).toBe(7);
  expect(
    createAriaCounts(make(), {
      ariaRowCountIncludesHeaders: false,
    }).getAriaRowCount(),
  ).toBe(5);
});

it('uses totalRowCount and returns -1 when unknown, then the real total', () => {
  const c = createAriaCounts(make(), { totalRowCount: 10000 });
  expect(c.getAriaRowCount()).toBe(10001);
  c.setRowCountUnknown(true);
  expect(c.getAriaRowCount()).toBe(-1);
  c.setTotalRowCount(250);
  c.setRowCountUnknown(false);
  expect(c.getAriaRowCount()).toBe(251);
});

it('counts footer and detail rows and handles zero rows', () => {
  const c = createAriaCounts(make(), { footerRows: 1, detailRows: 2 });
  expect(c.getAriaRowCount()).toBe(9);
  const api = make();
  const z = createAriaCounts(api);
  api.setPipeline({ filter: () => false });
  expect(z.getAriaRowCount()).toBe(1);
});

it('updates the bound root and fires rowCountChange on data changes', () => {
  const api = make();
  const onRowCountChange = vi.fn();
  const c = createAriaCounts(api, { onRowCountChange });
  const root = document.createElement('div');
  const release = c.applyTo(root);
  expect(root.getAttribute('aria-rowcount')).toBe('6');
  expect(root.getAttribute('aria-colcount')).toBe('2');
  api.setPipeline({ filter: (r) => r.id < 3 });
  expect(root.getAttribute('aria-rowcount')).toBe('3');
  expect(onRowCountChange).toHaveBeenCalledWith({
    previous: 6,
    next: 3,
    colCount: 2,
  });
  release();
  api.setPipeline({});
  expect(root.getAttribute('aria-rowcount')).toBe('3');
});

it('validates options', () => {
  expect(() => createAriaCounts(make(), { totalRowCount: -1 })).toThrow(
    GridConfigError,
  );
  expect(() => createAriaCounts(make(), { headerRowLevels: 1.5 })).toThrow(
    GridConfigError,
  );
});
