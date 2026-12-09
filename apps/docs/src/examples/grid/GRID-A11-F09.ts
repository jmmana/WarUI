import {
  createFocusModel,
  createGrid,
  type InitialFocusTarget,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const grid = createGrid({ rows, columns, getRowId });
const focus = createFocusModel(grid, { focusModel: 'roving-tabindex', getRowId });
cell.tabIndex = focus.getTabIndex(rowId, columnId);`;

type Row = Record<string, string | number>;
const columnIds = Array.from({ length: 8 }, (_, i) => `c${i + 1}`);
const rowTotal = 20;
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
    let ready = false;
    grid.setSelection(['5']);
    const model = createFocusModel(grid, {
      focusModel: kind,
      initialFocus: values.initialFocus as InitialFocusTarget,
      getRowId,
      onFocusedCellChange: () => sync(),
    });

    const demo = mountGridDemo<Row>(target, {
      grid,
      label: 'Focus demo grid',
      height: 320,
      selection: 'single',
      editable: [],
      hideStatus: true,
      rowId: (row) => String(row.id),
      onActiveCellChange(cell) {
        if (cell && cell.rowId !== undefined) {
          model.focusCell(cell.rowId, cell.columnId);
          sync();
        }
      },
    });
    const edge = (label: string) => {
      const input = target.ownerDocument.createElement('input');
      input.className = 'wgd-input';
      input.setAttribute('aria-label', label);
      input.placeholder = label;
      return input;
    };
    // Tab stops on both sides show that the grid is a single tab stop.
    demo.view.element.before(edge('Text before grid'));
    demo.view.element.after(edge('Text after grid'));
    const focusedOut = demo.output(
      'Focused cell',
      'Focused cell: none',
      'Focus model',
    );
    const modelOut = demo.output('Focus model state', '', 'Focus model');
    ready = true;

    function sync(): void {
      if (!ready) return;
      const focused = grid.getFocusedCell();
      focusedOut.value = focused
        ? `Focused cell: row ${focused.rowId}, column ${columnIds.indexOf(focused.columnId) + 1}`
        : 'Focused cell: none';
      const rowId = focused?.rowId ?? '1';
      const colId = focused?.columnId ?? 'c1';
      modelOut.value =
        kind === 'roving-tabindex'
          ? `roving-tabindex: tabIndex of the focused cell is ${model.getTabIndex(rowId, colId)}, of the next column ${model.getTabIndex(rowId, columnIds[Math.min(columnIds.length - 1, columnIds.indexOf(colId) + 1)] ?? colId)}; cell id ${model.getCellId(rowId, colId) ?? 'none'}`
          : `active-descendant: aria-activedescendant is ${model.getActiveDescendantId() ?? 'none'}`;
    }
    if (kind === 'active-descendant') {
      // One focusable grid element that points at the active cell.
      const gridEl = demo.view.gridElement;
      const follow = () => {
        if (gridEl.tabIndex !== 0) gridEl.tabIndex = 0;
        for (const el of gridEl.querySelectorAll<HTMLElement>('[tabindex="0"]'))
          el.tabIndex = -1;
        const cell = gridEl.querySelector<HTMLElement>(
          '[role=gridcell].active, [role=gridcell]',
        );
        if (!cell) return;
        cell.id ||= `a11f09-${cell.textContent}`;
        if (gridEl.getAttribute('aria-activedescendant') !== cell.id)
          gridEl.setAttribute('aria-activedescendant', cell.id);
      };
      new MutationObserver(follow).observe(gridEl, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['tabindex', 'class'],
      });
      follow();
    }
    demo.button('Move focus to row 1, column 1', () => {
      model.focusCell('1', 'c1');
      sync();
    });
    demo.button('Move focus to row 20, column 8', () => {
      model.focusCell(String(rowTotal), 'c8');
      sync();
    });
    sync();
  },
} satisfies Example;
