import {
  createFocusModel,
  createGrid,
  type InitialFocusTarget,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const grid = createGrid({ rows, columns, getRowId });
const focus = createFocusModel(grid, { focusModel: 'roving-tabindex', getRowId });
cell.tabIndex = focus.getTabIndex(rowId, columnId);`;

type Row = Record<string, string | number>;
const columnIds = Array.from({ length: 8 }, (_, i) => `c${i + 1}`);
const rowTotal = 20;
const css =
  '.demo-grid{border:1px solid gray;display:inline-block}.demo-row{display:flex}.demo-cell{min-width:4rem;padding:.3rem;border:1px solid #ccc}.demo-cell:focus,.demo-grid:focus .demo-cell[data-focused="true"]{outline:3px solid #005fcc;outline-offset:-3px}.demo-grid:focus{outline:none}';

function move(key: string, r: number, c: number): [number, number] | undefined {
  switch (key) {
    case 'ArrowUp':
      return [Math.max(0, r - 1), c];
    case 'ArrowDown':
      return [Math.min(rowTotal - 1, r + 1), c];
    case 'ArrowLeft':
      return [r, Math.max(0, c - 1)];
    case 'ArrowRight':
      return [r, Math.min(columnIds.length - 1, c + 1)];
    case 'Home':
      return [r, 0];
    case 'End':
      return [r, columnIds.length - 1];
    default:
      return undefined;
  }
}

export default {
  featureId: 'GRID-A11-F09',
  title: 'Roving focus model with single tab stop',
  description:
    'A 20x8 grid between two text inputs that takes up a single tab stop.',
  expectedBehavior:
    'Tab from the first input lands on one grid cell. Tab again leaves for the second input. Shift+Tab re-enters at the last focused cell. Clicking a cell moves focus there.',
  controls: [
    {
      name: 'focusModel',
      label: 'Focus model',
      type: 'select',
      default: 'roving-tabindex',
      options: [
        { value: 'roving-tabindex', label: 'roving-tabindex' },
        { value: 'active-descendant', label: 'active-descendant' },
      ],
    },
    {
      name: 'debug',
      label: 'Show debug overlay',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'initialFocus',
      label: 'Initial focus target',
      type: 'select',
      default: 'first-cell',
      options: [
        { value: 'first-cell', label: 'first cell' },
        { value: 'last-focused', label: 'last focused' },
        { value: 'selected-row', label: 'selected row' },
      ],
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createFocusModel',
      description: 'Derives the single tab stop from the logical focus.',
    },
    {
      kind: 'Method',
      name: 'focusCell',
      description: 'Sets the focused cell by row id and column id.',
    },
    {
      kind: 'Method',
      name: 'getFocusedCell',
      description: 'Reads the focused cell.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const kind =
      values.focusModel === 'active-descendant'
        ? 'active-descendant'
        : 'roving-tabindex';
    const rows: Row[] = Array.from({ length: rowTotal }, (_, r) => {
      const row: Row = { id: r + 1 };
      columnIds.forEach((id, c) => {
        row[id] = `r${r + 1}c${c + 1}`;
      });
      return row;
    });
    const getRowId = (row: Row) => row.id as number;
    const grid = createGrid<Row>({
      batching: 'sync',
      rows,
      columns: columnIds.map((id) => ({ id, field: id })),
      getRowId,
    });
    grid.setSelection(['5']);
    const model = createFocusModel(grid, {
      focusModel: kind,
      initialFocus: values.initialFocus as InitialFocusTarget,
      getRowId,
      onFocusedCellChange: () => sync(),
    });

    const style = doc.createElement('style');
    style.textContent = css;
    const field = (text: string) => {
      const label = doc.createElement('label');
      label.append(`${text} `);
      const input = doc.createElement('input');
      input.type = 'text';
      label.append(input);
      return label;
    };
    const root = doc.createElement('div');
    root.className = 'demo-grid';
    root.setAttribute('role', 'grid');
    root.setAttribute('aria-label', 'Focus demo grid');
    root.setAttribute('aria-rowcount', String(rowTotal + 1));
    root.setAttribute('aria-colcount', String(columnIds.length));
    const head = doc.createElement('div');
    head.className = 'demo-row';
    head.setAttribute('role', 'row');
    head.setAttribute('aria-rowindex', '1');
    columnIds.forEach((_, c) => {
      const h = doc.createElement('div');
      h.className = 'demo-cell';
      h.setAttribute('role', 'columnheader');
      h.setAttribute('aria-colindex', String(c + 1));
      h.textContent = `Col ${c + 1}`;
      head.append(h);
    });
    root.append(head);
    const cells: HTMLElement[][] = [];
    rows.forEach((_, r) => {
      const line = doc.createElement('div');
      line.className = 'demo-row';
      line.setAttribute('role', 'row');
      line.setAttribute('aria-rowindex', String(r + 2));
      const lineCells: HTMLElement[] = [];
      columnIds.forEach((col, c) => {
        const cell = doc.createElement('div');
        cell.className = 'demo-cell';
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-colindex', String(c + 1));
        cell.dataset.row = String(r + 1);
        cell.dataset.col = col;
        const id = model.getCellId(String(r + 1), col);
        if (id) cell.id = id;
        cell.textContent = `r${r + 1}c${c + 1}`;
        line.append(cell);
        lineCells.push(cell);
      });
      cells.push(lineCells);
      root.append(line);
    });

    const overlay = doc.createElement('p');
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-label', 'Focused cell');
    overlay.hidden = values.debug !== true;

    function sync(): void {
      const focused = grid.getFocusedCell();
      cells.forEach((line, r) =>
        line.forEach((cell, c) => {
          const colId = columnIds[c] ?? '';
          if (kind === 'roving-tabindex')
            cell.setAttribute(
              'tabindex',
              String(model.getTabIndex(String(r + 1), colId)),
            );
          else cell.removeAttribute('tabindex');
          const isFocused =
            focused?.rowId === String(r + 1) && focused.columnId === colId;
          cell.dataset.focused = String(isFocused);
        }),
      );
      if (kind === 'active-descendant') {
        root.setAttribute('tabindex', '0');
        const active = model.getActiveDescendantId();
        if (active) root.setAttribute('aria-activedescendant', active);
        else root.removeAttribute('aria-activedescendant');
      } else {
        root.removeAttribute('tabindex');
        root.removeAttribute('aria-activedescendant');
      }
      overlay.textContent = focused
        ? `Focused cell: row ${focused.rowId}, column ${columnIds.indexOf(focused.columnId) + 1}`
        : 'Focused cell: none';
    }

    root.addEventListener('focusin', (event) => {
      if (kind !== 'roving-tabindex') return;
      const el = (event.target as Element).closest('[role="gridcell"]');
      if (!(el instanceof HTMLElement)) return;
      const current = grid.getFocusedCell();
      const rowId = el.dataset.row ?? '';
      const colId = el.dataset.col ?? '';
      if (current?.rowId !== rowId || current.columnId !== colId)
        model.focusCell(rowId, colId);
      sync();
    });
    root.addEventListener('focus', (event) => {
      if (kind !== 'active-descendant' || event.target !== root) return;
      model.enter();
      sync();
    });
    root.addEventListener('click', (event) => {
      if (kind !== 'active-descendant') return;
      const el = (event.target as Element).closest('[role="gridcell"]');
      if (!(el instanceof HTMLElement)) return;
      model.focusCell(el.dataset.row ?? '', el.dataset.col ?? '');
      root.focus();
      sync();
    });
    root.addEventListener('keydown', (event) => {
      const focused = grid.getFocusedCell();
      if (!focused) return;
      const next = move(
        event.key,
        Number(focused.rowId) - 1,
        columnIds.indexOf(focused.columnId),
      );
      if (!next) return;
      event.preventDefault();
      model.focusCell(
        String(next[0] + 1),
        columnIds[next[1]] ?? focused.columnId,
      );
      if (kind === 'roving-tabindex') cells[next[0]]?.[next[1]]?.focus();
      sync();
    });

    sync();
    target.append(
      style,
      field('Text before grid'),
      root,
      field('Text after grid'),
      overlay,
    );
  },
} satisfies Example;
