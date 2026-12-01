import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Product {
  id: number;
  name: string;
  price: number;
}

const source = `const api = createGrid({ rows, columns, getRowId, focusRestoreOnRefresh: true });
api.on('focus:changed', ({ previous, next }) => inspector(next));
api.setFocusedCell({ rowId: '42', columnId: 'name' });
api.getFocusedCell(); // survives sort and setRows`;

const columnIds = ['id', 'name', 'price'] as const;
const WINDOW = 12;

export default {
  featureId: 'GRID-A01-F22',
  title: 'Focus ownership and restoration',
  description:
    'A virtualised grid whose logical focus is keyed by row and column ID and mapped to one roving tab stop.',
  expectedBehavior:
    'Focus persists across sort and refresh. Deleting the focused row moves focus to the next row, or to the previous row at the end. Exactly one cell has tabindex=0 at any time.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getFocusedCell',
      description: 'Returns the logical FocusPosition.',
    },
    {
      kind: 'Method',
      name: 'setFocusedCell',
      description: 'Sets or clears the logical focus without moving DOM focus.',
    },
    {
      kind: 'Method',
      name: 'focusGrid',
      description: 'Ensures a focus position exists and returns it.',
    },
    {
      kind: 'Event',
      name: 'focus:changed',
      description: 'Fires with the previous and next position.',
    },
    {
      kind: 'Option',
      name: 'focusRestoreOnRefresh',
      description: 'Moves focus to a neighbouring row when its row is removed.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let data: Product[] = Array.from({ length: 10000 }, (_, i) => ({
      id: i + 1,
      name: `Product ${i + 1}`,
      price: 5 + (i % 25),
    }));
    let top = 0;
    const restore = doc.createElement('input');
    restore.type = 'checkbox';
    restore.checked = true;
    const restoreLabel = doc.createElement('label');
    restoreLabel.append(restore, ' Restore focus on refresh');
    const inspector = doc.createElement('p');
    inspector.setAttribute('role', 'status');
    inspector.setAttribute('aria-label', 'Focus position');
    const gridEl = doc.createElement('div');
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Products');

    const render = () => {
      const focus = grid.getFocusedCell();
      const hadFocus = gridEl.contains(doc.activeElement);
      const visible = grid.getVisibleRows();
      gridEl.setAttribute('aria-rowcount', String(visible.length + 1));
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      header.setAttribute('aria-rowindex', '1');
      for (const id of columnIds) {
        const th = doc.createElement('span');
        th.setAttribute('role', 'columnheader');
        th.textContent = id + ' ';
        header.append(th);
      }
      let tab: HTMLElement | undefined;
      let firstCell: HTMLElement | undefined;
      const rows = visible.slice(top, top + WINDOW).map((row, r) => {
        const rowId = String(row.id);
        const tr = doc.createElement('div');
        tr.setAttribute('role', 'row');
        tr.setAttribute('aria-rowindex', String(top + r + 2));
        columnIds.forEach((columnId, c) => {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.setAttribute('aria-colindex', String(c + 1));
          cell.tabIndex = -1;
          cell.textContent = String(row[columnId]);
          cell.addEventListener('click', () => grid.focusCell(rowId, columnId));
          cell.addEventListener('keydown', (event) => {
            const ids = grid.getVisibleRows().map((item) => String(item.id));
            let at = ids.indexOf(rowId);
            let col = c;
            if (event.key === 'ArrowDown') at++;
            else if (event.key === 'ArrowUp') at--;
            else if (event.key === 'ArrowRight') col++;
            else if (event.key === 'ArrowLeft') col--;
            else if (event.key === 'Home') col = 0;
            else if (event.key === 'End') col = columnIds.length - 1;
            else if (event.key === 'PageDown') at += WINDOW;
            else if (event.key === 'PageUp') at -= WINDOW;
            else return;
            event.preventDefault();
            at = Math.max(0, Math.min(ids.length - 1, at));
            col = Math.max(0, Math.min(columnIds.length - 1, col));
            if (at < top) top = at;
            else if (at >= top + WINDOW) top = at - WINDOW + 1;
            const nextRow = ids[at];
            const nextCol = columnIds[col];
            if (nextRow !== undefined && nextCol !== undefined)
              grid.focusCell(nextRow, nextCol);
          });
          firstCell ??= cell;
          if (focus?.rowId === rowId && focus.columnId === columnId) tab = cell;
          tr.append(cell);
        });
        return tr;
      });
      gridEl.replaceChildren(header, ...rows);
      const stop = tab ?? firstCell;
      if (stop) {
        stop.tabIndex = 0;
        if (hadFocus) stop.focus({ preventScroll: true });
      }
      inspector.textContent = focus
        ? `row ${focus.rowId}, column ${focus.columnId}`
        : 'no focus';
    };

    const build = (): GridApi<Product> => {
      const api = createGrid<Product>({
        batching: 'sync',
        rows: data,
        columns: columnIds.map((id) => ({ id, field: id })),
        getRowId: (row) => row.id,
        focusRestoreOnRefresh: restore.checked,
      });
      api.subscribe((state) => state.version, render);
      return api;
    };
    let grid = build();
    restore.addEventListener('change', () => {
      const sort = grid.getState().query.sort;
      grid.dispose();
      grid = build();
      grid.setSort(sort);
      render();
    });
    target.append(
      restoreLabel,
      action(doc, 'Sort by price', () =>
        grid.setSort(
          grid.getState().query.sort.length
            ? []
            : [{ columnId: 'price', direction: 'asc' }],
        ),
      ),
      action(doc, 'Refresh data', () => {
        data = data.map((row) => ({ ...row }));
        grid.setRows(data);
      }),
      action(doc, 'Delete focused row', () => {
        const focus = grid.getFocusedCell();
        if (!focus) return;
        data = data.filter((row) => String(row.id) !== focus.rowId);
        grid.setRows(data);
      }),
      inspector,
      gridEl,
    );
    render();
  },
} satisfies Example;
