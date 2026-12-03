import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createCellRenderers,
  type CellRendererProps,
} from './cell-renderer.js';

type Row = { id: number; name: string };
const rows: Row[] = [
  { id: 1, name: 'Ada' },
  { id: 2, name: 'Lin' },
];
const make = () =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'name', field: 'name' }],
    getRowId: (r) => r.id,
  });

it('passes the full props contract', () => {
  const api = make();
  const seen: CellRendererProps<Row, unknown>[] = [];
  const cr = createCellRenderers(api, {
    columns: [
      {
        id: 'name',
        cellRendererParams: { compact: true },
        cellRenderer: (props) => {
          seen.push(props);
        },
      },
    ],
  });
  cr.mount(document.createElement('div'), rows[1] as Row, 'name', 1);
  const p = seen[0];
  expect(p?.value).toBe('Lin');
  expect(p?.formattedValue).toBe('Lin');
  expect(p?.row).toBe(rows[1]);
  expect(p?.column.id).toBe('name');
  expect(p?.rowIndex).toBe(1);
  expect(p?.api).toBe(api);
  expect(p?.params).toEqual({ compact: true });
});

it('reuses the instance through refresh and remounts when refresh returns false', () => {
  const api = make();
  const destroy = vi.fn();
  let mode = true;
  const cr = createCellRenderers(api, {
    columns: [
      {
        id: 'name',
        cellRenderer: (props, el) => {
          el.textContent = props.formattedValue;
          return {
            refresh: (next) => {
              el.textContent = next.formattedValue;
              return mode;
            },
            destroy,
          };
        },
      },
    ],
  });
  const el = document.createElement('div');
  const cell = cr.mount(el, rows[0] as Row, 'name');
  cell.refresh({ id: 1, name: 'Ada B' });
  expect(el.textContent).toBe('Ada B');
  expect(destroy).not.toHaveBeenCalled();
  mode = false;
  cell.refresh({ id: 1, name: 'Ada C' });
  expect(destroy).toHaveBeenCalledOnce();
  expect(el.textContent).toBe('Ada C');
});

it('contains errors to the cell and unmounts cleanly', () => {
  const api = make();
  const onError = vi.fn();
  const destroy = vi.fn();
  const cr = createCellRenderers(api, {
    onError,
    columns: [
      {
        id: 'name',
        cellRenderer: (props, el) => {
          if (props.row.id === 1) throw new Error('boom');
          el.textContent = 'ok';
          return { destroy };
        },
      },
    ],
  });
  const bad = document.createElement('div');
  const good = document.createElement('div');
  cr.mount(bad, rows[0] as Row, 'name');
  const handle = cr.mount(good, rows[1] as Row, 'name');
  expect(bad.textContent).toBe('Ada');
  expect(bad.dataset.error).toBe('true');
  expect(onError).toHaveBeenCalledOnce();
  expect(cr.getMountedCount()).toBe(2);
  handle.unmount();
  handle.unmount();
  expect(destroy).toHaveBeenCalledOnce();
  expect(good.childNodes).toHaveLength(0);
  expect(cr.getMountedCount()).toBe(1);
  api.dispose();
  expect(cr.getMountedCount()).toBe(0);
});

it('renders plain text without a renderer and validates columns', () => {
  const api = make();
  const cr = createCellRenderers(api, { columns: [] });
  const el = document.createElement('div');
  cr.mount(el, rows[0] as Row, 'name');
  expect(el.textContent).toBe('Ada');
  expect(() => cr.mount(el, rows[0] as Row, 'zz')).toThrow(GridConfigError);
  expect(() => createCellRenderers(api, { columns: [{ id: 'zz' }] })).toThrow(
    GridConfigError,
  );
});
